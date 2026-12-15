"""Check and plan a roadmap, expand a legacy draft, inspect content or manage link confirmations."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import time
from pathlib import Path
from tempfile import TemporaryDirectory

import build_roadmap as planner
import schema_check


def unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate JSON key '{key}'")
        result[key] = value
    return result


def read(path):
    try:
        data = json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=unique_object)
    except ValueError as e:
        raise ValueError(f"{path}: {e}") from e
    return obj(data, str(path))


def write(path, data):
    text = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    if path.exists() and path.read_bytes() == text.encode("utf-8"):
        return
    with TemporaryDirectory(dir=path.parent) as directory:
        tmp = Path(directory) / path.name
        tmp.write_text(text, encoding="utf-8")
        tmp.replace(path)


def obj(value, label):
    if not isinstance(value, dict):
        raise ValueError(f"{label}: expected an object")
    return value


def items(value, label):
    if not isinstance(value, list):
        raise ValueError(f"{label}: expected an array")
    return value


def require_valid(errors):
    if errors:
        raise ValueError("\nerror: ".join(errors))


def inherit(plan, brief):
    timing = brief["time"]
    schedule = obj(plan.setdefault("schedule", {}), "schedule")
    if "week" in schedule and "hoursPerDay" in schedule:
        raise ValueError("draft schedule: use week for a custom rhythm or hoursPerDay for automatic planning")
    if "week" not in schedule:
        schedule.setdefault("hoursPerDay", timing["days"])
    for field in ("when", "startDate", "breaks"):
        if field in timing:
            schedule.setdefault(field, timing[field])
    if brief.get("language", "en") != "en":
        plan.setdefault("language", brief["language"])
    if "theme" in brief["output"]:
        plan.setdefault("theme", brief["output"]["theme"])
    learner = obj(plan.setdefault("learner", {}), "learner")
    learner.setdefault("background", brief["start"]["background"])
    learner.setdefault("outcome", brief["goal"]["outcome"])
    learner.setdefault("hoursPerWeek", timing["hoursPerWeek"])
    if brief.get("deadline", "none") != "none":
        learner.setdefault("deadline", brief["deadline"])


def sibling(folder, ref):
    if not isinstance(ref, str) or not re.fullmatch(r"[\w-]+/[\w-]+", ref):
        raise ValueError("expected sibling-folder/id")
    slug, key = ref.split("/")
    source = folder.parent / slug
    if source.resolve().parent != folder.parent or source.resolve() == folder:
        raise ValueError(f"invalid sibling source '{slug}'")
    return source, key


def source_topic(folder, ref, sources):
    source, key = sibling(folder, ref)
    if source not in sources:
        data = read(source / "roadmap.json")
        require_valid(schema_check.check(data))
        require_valid(planner.reference_errors(data))
        sources[source] = {t["id"]: t for t in data["topics"]}
    if key not in sources[source]:
        raise ValueError(f"unknown source topic '{ref}'")
    return sources[source][key]


def resource(value, folder, registries):
    if isinstance(value, dict) and "ref" not in value:
        return value
    overrides = value.copy() if isinstance(value, dict) else {"ref": value}
    key = overrides.pop("ref")
    source = folder
    if isinstance(key, str) and "/" in key:
        source, key = sibling(folder, key)
    if source not in registries:
        path = source / "resources.json"
        registries[source] = read(path) if path.exists() else {}
    registry = registries[source]
    if not isinstance(key, str) or key not in registry:
        raise ValueError(f"unknown resource '{key}'")
    return {**obj(registry[key], key), **overrides}


def expand(folder, brief):
    plan = read(folder / "draft.json")
    plan.setdefault("schemaVersion", 1)
    inherit(plan, brief)
    if "topics" in plan:
        raise ValueError("draft.json: nest topics inside phases")
    registries = {}
    sources = {}
    plan["topics"] = []
    for phase in items(plan.get("phases"), "phases"):
        obj(phase, "phase")
        pid = phase.get("id")
        for raw in items(phase.pop("topics", []), f"phase {pid} topics"):
            if isinstance(raw, str):
                raw = {"from": raw}
            obj(raw, f"phase {pid} topic")
            for short, full in (("needs", "prerequisites"), ("done", "doneWhen")):
                if short in raw:
                    if full in raw:
                        raise ValueError(f"phase {pid}: use only one of {short} and {full}")
                    raw[full] = raw.pop(short)
            if "phase" in raw:
                raise ValueError(f"phase {pid}: topics inherit phase automatically")
            base = source_topic(folder, raw.pop("from"), sources) if "from" in raw else {}
            topic = {**base, **raw, "phase": pid}
            for field in raw:
                if raw[field] is None and field in base:
                    del topic[field]
            if "resources" in topic:
                values = items(topic["resources"], f"topic {topic.get('id')} resources")
                topic["resources"] = [resource(v, folder, registries) for v in values]
            plan["topics"].append(topic)
    return plan


def inspect(plan, args):
    if args.topic:
        for topic in plan["topics"]:
            if topic["id"] == args.topic:
                return topic
        raise ValueError(f"unknown topic '{args.topic}'")
    if args.week:
        return planner.planned_week(plan)
    if args.resources:
        return list(links(plan).values())
    if args.phase:
        for phase in plan["phases"]:
            if phase["id"] == args.phase:
                return {**phase, "topics": [t for t in plan["topics"] if t["phase"] == args.phase]}
        raise ValueError(f"unknown phase '{args.phase}'")
    return [
        [p["id"], p["track"], p["title"], [t["id"] for t in plan["topics"] if t["phase"] == p["id"]]]
        for p in plan["phases"]
    ]


def links(plan):
    """One confirmation per URL and exact set of titles, regardless of topic notes."""
    groups = {}
    for entry in [*plan.get("goals", []), *(r for t in plan["topics"] for r in t.get("resources", []))]:
        if "url" in entry:
            groups.setdefault(entry["url"], set()).add(entry["title"])
    result = {}
    for url, titles in groups.items():
        pair = [url, sorted(titles)]
        key = hashlib.sha256(json.dumps(pair).encode()).hexdigest()[:16]
        result[key] = pair
    return result


def link_cache(folder):
    path = folder.parent / ".roadmap-verified.json"
    cache = read(path) if path.exists() else {}
    now = int(time.time())
    cache = {k: v for k, v in cache.items() if type(v) is int and 0 <= now - v < 30 * 86400}
    return path, cache


def verify(plan, folder, args):
    path, cache = link_cache(folder)
    current = links(plan)
    if args.confirm:
        unknown = set(args.confirm) - current.keys()
        if unknown:
            raise ValueError(f"unknown confirmation: {', '.join(sorted(unknown))}")
        cache.update(dict.fromkeys(args.confirm, int(time.time())))
        write(path, cache)
        return
    for key, pair in current.items():
        if args.refresh or key not in cache:
            print(json.dumps([key, *pair], ensure_ascii=False, separators=(",", ":")))


def compile_plan(plan, brief, folder, args):
    output = folder / "roadmap.json"
    if args.keep_months and (folder / "draft.json").exists() and output.exists():
        previous = read(output)
        require_valid(schema_check.check(previous))
        months = {p["id"]: p["months"] for p in previous["phases"] if "months" in p}
        for phase in plan["phases"]:
            if isinstance(phase.get("id"), str) and phase["id"] in months:
                phase.setdefault("months", months[phase["id"]])
    if args.batch:
        require_valid(schema_check.check(plan))
        require_valid(planner.reference_errors(plan, partial=True))
        if brief is not None:
            require_valid(planner.brief_errors(brief, plan))
        return
    errors, warnings, result = planner.run(plan, brief, replan=not args.keep_months)
    require_valid(errors)
    if args.command == "import":
        target = args.destination.resolve()
        if target.exists():
            raise ValueError("import requires a new destination folder")
        if "hoursPerDay" in plan["schedule"]:
            plan["schedule"].pop("week", None)
        if not args.keep_months:
            for phase in plan["phases"]:
                phase.pop("months", None)
        if brief is not None:
            # Older compiled plans can leave the deadline and learner context in the brief.
            inherit(plan, brief)
        plan.pop("$schema", None)
        require_valid(schema_check.check(plan))
        target.mkdir(parents=True)
        write(target / "roadmap.json", plan)
    elif args.command == "compile":
        write(output, result["roadmap"])
    elif args.out:
        target = args.out.resolve()
        if target == output.resolve() or target in [
            (folder / name).resolve() for name in ("brief.json", "draft.json", "resources.json")
        ]:
            raise ValueError("choose a separate output file to preserve the source")
        target.parent.mkdir(parents=True, exist_ok=True)
        write(target, result["roadmap"])
    if not args.quiet:
        for warning in warnings:
            print(f"warning: {warning}", file=sys.stderr)
        if not args.no_summary:
            print(planner.summary(plan, result, compact=args.compact))
            report_links(plan, folder)


def report_links(plan, folder):
    resources = links(plan)
    if not resources:
        return
    try:
        _, cache = link_cache(folder)
    except (ValueError, OSError) as error:
        print(f"warning: cannot read link cache: {error}", file=sys.stderr)
        cache = {}
    pending = [(key, pair) for key, pair in resources.items() if key not in cache]
    if pending:
        print(f"Links pending review ({len(pending)})")
        for key, (url, titles) in pending:
            print(f"  {key}  {', '.join(titles)} — {url}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    common = argparse.ArgumentParser(add_help=False)
    common.add_argument("--quiet", action="store_true")
    common.add_argument("--no-summary", action="store_true")
    common.add_argument("--compact", action="store_true")
    common.add_argument("--keep-months", action="store_true")
    common.add_argument("folder", type=Path)
    compiler = commands.add_parser("compile", parents=[common])
    compiler.add_argument("--batch", action="store_true")
    check = commands.add_parser("check", parents=[common])
    mode = check.add_mutually_exclusive_group()
    mode.add_argument("--batch", action="store_true")
    mode.add_argument("--out", type=Path)
    importer = commands.add_parser("import", parents=[common])
    importer.add_argument("destination", type=Path)
    importer.set_defaults(batch=False)
    view = commands.add_parser("inspect")
    select = view.add_mutually_exclusive_group()
    select.add_argument("--phase")
    select.add_argument("--topic")
    select.add_argument("--resources", action="store_true")
    select.add_argument("--week", action="store_true")
    select.add_argument("--registry", action="store_true")
    verification = commands.add_parser("verify")
    mode = verification.add_mutually_exclusive_group()
    mode.add_argument("--confirm", nargs="+")
    mode.add_argument("--refresh", action="store_true")
    for command in (view, verification):
        command.add_argument("folder", type=Path)
    args = parser.parse_args()
    folder = args.folder.resolve()
    if folder.is_file():
        folder = folder.parent
    if args.command == "inspect" and args.registry:
        registry = read(folder / "resources.json")
        print(json.dumps({k: obj(v, k).get("title") for k, v in registry.items()}, ensure_ascii=False))
        return
    draft = (folder / "draft.json").exists()
    brief_file = folder / "brief.json"
    roadmap_file = folder / "roadmap.json"
    if args.command == "check" and not args.out and not draft and not roadmap_file.exists() and brief_file.exists():
        require_valid(schema_check.check(read(brief_file), schema_check.load_schema("brief")))
        if not args.quiet and not args.no_summary:
            print(f"{brief_file}: valid (brief schema)")
        return
    brief = None
    if draft or args.command == "compile":
        brief = read(brief_file)
        require_valid(schema_check.check(brief, schema_check.load_schema("brief")))
        plan = expand(folder, brief)
    else:
        plan = read(roadmap_file)
        if args.command in ("check", "import") and brief_file.exists():
            brief = read(brief_file)
    if args.command in ("check", "compile", "import"):
        compile_plan(plan, brief, folder, args)
        return
    require_valid(schema_check.check(plan))
    if args.command == "inspect":
        print(json.dumps(inspect(plan, args), ensure_ascii=False, separators=(",", ":")))
    else:
        verify(plan, folder, args)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as error:
        sys.exit(f"error: {error}")
