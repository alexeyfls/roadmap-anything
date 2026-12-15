#!/usr/bin/env python3
"""Check a roadmap (and the brief it was made from), then plan its months.

    python3 build_roadmap.py roadmap.json [--brief brief.json] [--emit-json out.json] [--replan] [--quiet]

Checks, in order:
  1. the roadmap matches references/roadmap.schema.json exactly (schema_check.py);
  2. the rules a schema cannot express: ids that refer to each other, prerequisite cycles,
     track-kind limits, one checkpoint per phase (the same rules as ui-kit/integration/check.mjs);
  3. with --brief: the brief matches its schema, and the roadmap agrees with it.

Then it plans the core path day by day from the weekly rhythm, skipping breaks, and gives every
phase its months. Months already set are kept; --replan plans them all again (and remakes
schedule.week from hoursPerDay). --emit-json writes the roadmap back with `months` on every phase
and `schedule.week`; it may be the input file itself.

Exit 1 on any error (nothing is written); warnings never stop it. Standard library only.
The skill's CLI (scripts/roadmap.mjs) runs this; you rarely need to call it yourself.
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from datetime import date, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import schema_check  # noqa: E402

DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
MONTH_DAYS = 30.44
KIND_LIMITS = (("foundation", 1), ("fundamentals", 1), ("practice", 1), ("main", 4))
KIND_ORDER = {"foundation": 0, "main": 1, "fundamentals": 2, "practice": 3}
STUDY_RUN_MAX = 3  # learn/study topics in a row before a warning


def is_core(t: dict, phase: dict) -> bool:
    return t.get("tier", "advanced" if phase.get("advanced") else "core") == "core"


# ---------------------------------------------------------------- checks
def reference_errors(d: dict, *, partial: bool = False) -> list[str]:
    """Rules a schema cannot express. Keep in step with referenceErrors() in ui-kit/integration/check.mjs."""
    errs: list[str] = []

    def ids(items, what):
        seen = set()
        for x in items or []:
            if x["id"] in seen:
                errs.append(f"duplicate {what} id '{x['id']}'")
            seen.add(x["id"])
        return seen

    tracks, phases, topics, goals = (
        ids(d["tracks"], "track"),
        ids(d["phases"], "phase"),
        ids(d["topics"], "topic"),
        ids(d.get("goals"), "goal"),
    )
    kinds = [t["kind"] for t in d["tracks"]]
    for k, mx in KIND_LIMITS:
        if kinds.count(k) > mx:
            errs.append(f"at most {mx} track(s) of kind '{k}' (found {kinds.count(k)})")
    if "main" not in kinds:
        errs.append("at least one track of kind 'main' is needed")
    for p in d["phases"]:
        if p["track"] not in tracks:
            errs.append(f"phase '{p['id']}': unknown track '{p['track']}'")
        if p.get("months") and p["months"][0] > p["months"][1]:
            errs.append(f"phase '{p['id']}': months must be [start, end] with 1 <= start <= end")
        for g in p.get("goals", []):
            if g not in goals:
                errs.append(f"phase '{p['id']}': unknown goal '{g}'")
    for t in d["topics"]:
        if t["phase"] not in phases:
            errs.append(f"topic '{t['id']}': unknown phase '{t['phase']}'")
        for k in ("prerequisites", "usedBy"):
            for x in t.get(k, []):
                if not partial and x not in topics:
                    errs.append(f"topic '{t['id']}': {k} names unknown topic '{x}'")
                if x == t["id"]:
                    errs.append(f"topic '{t['id']}': lists itself in {k}")
        for g in t.get("goals", []):
            if g not in goals:
                errs.append(f"topic '{t['id']}': unknown goal '{g}'")
    for p in d["phases"]:
        own = [t for t in d["topics"] if t["phase"] == p["id"]]
        if not partial and not any(t["kind"] != "checkpoint" for t in own):
            errs.append(f"phase '{p['id']}': has no topics")
        if sum(t["kind"] == "checkpoint" for t in own) > 1:
            errs.append(f"phase '{p['id']}': at most one checkpoint")

    pre = {t["id"]: t.get("prerequisites", []) for t in d["topics"]}
    state: dict[str, int] = {}

    def visit(n, path) -> bool:  # True when a cycle was found (only the first is reported)
        if state.get(n) == 2:
            return False
        if state.get(n) == 1:
            errs.append("prerequisite cycle: " + " -> ".join(path[path.index(n) :] + [n]))
            return True
        state[n] = 1
        if any(x in pre and visit(x, path + [n]) for x in pre.get(n, [])):
            return True
        state[n] = 2
        return False

    any(visit(n, []) for n in pre)
    for g in d.get("goals", []):
        for r in g.get("requirements", []):
            for x in r["topics"]:
                if not partial and x not in topics:
                    errs.append(f"goal '{g['id']}': requirement '{r['label']}' names unknown topic '{x}'")
    if d.get("primaryGoal") and d["primaryGoal"] not in goals:
        errs.append(f"primaryGoal '{d['primaryGoal']}' is not a goal id")
    for m in d.get("milestones", []):
        for x in m["afterPhases"]:
            if x not in phases:
                errs.append(f"milestone '{m['label']}': unknown phase '{x}'")
    for b in d["schedule"].get("breaks", []):
        if b["to"] < b["from"]:
            errs.append(
                f"schedule.breaks: '{b.get('label', b['from'])}' ends ({b['to']}) before it starts ({b['from']})"
            )
    return errs


def content_warnings(d: dict) -> list[str]:
    """Things that pass the checks but make a weaker plan."""
    out: list[str] = []
    phase = {p["id"]: p for p in d["phases"]}
    for t in d["topics"]:
        if t["kind"] == "checkpoint":
            continue
        if t["hours"] > 40:
            out.append(f"topic '{t['id']}': {t['hours']} h is long; split topics over ~30 h")
        if not t.get("resources"):
            out.append(f"topic '{t['id']}': no resources")
    for p in d["phases"]:
        # study and practice should alternate in list order (the path map and the planner follow it)
        run: list[str] = []
        for t in [t for t in d["topics"] if t["phase"] == p["id"]] + [{"kind": "build", "tier": "core"}]:
            if t["kind"] == "checkpoint" or not is_core(t, phase[p["id"]]):
                continue
            if t["kind"] in ("learn", "study"):
                run.append(t["id"])
                continue
            if len(run) >= STUDY_RUN_MAX:
                out.append(
                    f"phase '{p['id']}': {len(run)} study topics in a row ({', '.join(run)}); "
                    "put a build topic between them so study and practice alternate"
                )
            run = []
    sch = d["schedule"]
    for b in sch.get("breaks", []):
        if sch.get("startDate") and b["from"] <= b["to"] < sch["startDate"]:
            out.append(
                f"schedule.breaks: '{b.get('label', b['from'])}' is over before the plan starts ({sch['startDate']})"
            )
    return out


def brief_errors(b: dict, d: dict) -> list[str]:
    """The brief matches its schema, and the roadmap agrees with what it asked for."""
    errs = [f"brief schema: {e}" for e in schema_check.check(b, schema_check.load_schema("brief"))]
    if errs:
        return errs
    t, sch = b["time"], d["schedule"]
    days = {k: float(v) for k, v in t["days"].items() if v > 0}
    if abs(sum(days.values()) - t["hoursPerWeek"]) > 0.01:
        errs.append(
            f"brief: time.days add up to {sum(days.values()):g} h, but time.hoursPerWeek is {t['hoursPerWeek']:g}"
        )
    planned = day_hours(sch)
    if {k: round(v, 2) for k, v in planned.items()} != {k: round(v, 2) for k, v in days.items()}:
        errs.append(f"roadmap schedule ({_days(planned)}) differs from brief time.days ({_days(days)})")
    for key in ("when", "startDate", "breaks"):
        if (t.get(key) or None) != (sch.get(key) or None):
            errs.append(f"roadmap schedule.{key} differs from brief time.{key}")
    if b.get("language", "en") != d.get("language", "en"):
        errs.append(
            f"roadmap language '{d.get('language', 'en')}' differs from brief language '{b.get('language', 'en')}'"
        )
    if "theme" in b["output"] and b["output"]["theme"] != d.get("theme"):
        errs.append("roadmap theme differs from brief output.theme")
    kinds = {tr["kind"] for tr in d["tracks"]}
    for k, on in (b.get("shape", {}).get("tracks") or {}).items():
        if on != (k in kinds):
            errs.append(
                f"brief shape.tracks.{k} is {str(on).lower()}, but the roadmap {'has no' if on else 'has a'} {k} track"
            )
    return errs


def brief_warnings(b: dict, d: dict, months: dict[str, list[int]]) -> list[str]:
    out = []
    gtype = b["goal"]["type"]
    if gtype == "career" and not d.get("goals"):
        out.append("brief goal.type is career, but the roadmap has no goals (role cards)")
    if gtype == "exam" and not d.get("milestones"):
        out.append("brief goal.type is exam, but the roadmap has no milestone for the exam")
    deadline, start = b.get("deadline", "none"), b["time"].get("startDate")
    if deadline != "none" and start:
        end = date.fromisoformat(start) + timedelta(days=round(core_end(d, months) * MONTH_DAYS))
        if end.isoformat() > deadline:
            out.append(
                f"the core path ends about {end.isoformat()}, after the deadline {deadline}: "
                "cut scope, add hours or move the date"
            )
    return out


def day_hours(sch: dict) -> dict[str, float]:
    if sch.get("hoursPerDay"):
        return {k: float(v) for k, v in sch["hoursPerDay"].items() if v > 0}
    return {k: sum(s["hours"] for s in v) for k, v in (sch.get("week") or {}).items() if v}


def _days(h: dict) -> str:
    return ", ".join(f"{k} {v:g}" for k, v in sorted(h.items(), key=lambda kv: DAYS.index(kv[0]))) or "none"


# ---------------------------------------------------------------- weekly rhythm
def auto_week(d: dict) -> dict:
    """Turn hours per day into lane sessions: whole days per lane, long main days as build blocks."""
    sch = d["schedule"]
    per_day = {k: float(v) for k, v in sch["hoursPerDay"].items() if v > 0}
    kinds = [t["kind"] for t in d["tracks"]]
    wu = sch.get("writeUp")
    week: dict[str, list] = {k: [] for k in DAYS}
    # the write-up takes its hours from its day (default: the last study day of the week)
    if wu and wu.get("hours", 0) > 0 and per_day:
        wday = wu.get("day") or [k for k in DAYS if k in per_day][-1]
        if per_day.get(wday, 0) >= wu["hours"]:
            week[wday].append({"lane": "write", "hours": wu["hours"], "label": "Write-up"})
            per_day[wday] -= wu["hours"]
    share = {
        "main": 0.45,
        "second": 0.2 if kinds.count("main") > 1 else 0.0,
        "fundamentals": 0.2 if "fundamentals" in kinds else 0.0,
        "practice": 0.15 if "practice" in kinds else 0.0,
    }
    total, parts = sum(per_day.values()), sum(share.values())
    budget = {k: total * v / parts for k, v in share.items() if v > 0}
    for day in sorted((k for k in per_day if per_day[k] > 0), key=lambda k: (-per_day[k], DAYS.index(k))):
        lane = max(budget, key=lambda k: (budget[k], k == "main"))
        h = per_day[day]
        budget[lane] -= h
        prefer, label = {
            "main": ("build", "Long build block") if h >= 3 else ("learn", "Reading and exercises"),
            "second": ("build", "Build session"),
            "fundamentals": ("any", "Fundamentals"),
            "practice": ("any", "Practice"),
        }[lane]
        week[day].insert(0, {"lane": lane, "hours": h, "label": label, "prefer": prefer})
    return {k: v for k, v in week.items() if v}


# ---------------------------------------------------------------- planner
def simulate(d: dict, week: dict, months: dict, gated: bool):
    """Plan the core path day by day. Returns the first and last plan day of each phase, and the end day.

    Lanes: `main` works on the earliest open foundation/main phase, `second` on an open phase of
    another track (gated: only once its planned start month has come), `fundamentals` and
    `practice` on their own tracks. A topic waits for its prerequisites; a session prefers topics
    of its `prefer` kind.
    """
    kind_of = {t["id"]: t["kind"] for t in d["tracks"]}
    phase = {p["id"]: p for p in d["phases"]}
    order = [p for p in d["phases"] if not p.get("advanced")]
    if gated:
        order.sort(key=lambda p: (months[p["id"]][0], months[p["id"]][1], d["phases"].index(p)))
    by_id = {t["id"]: t for t in d["topics"]}
    in_plan = {
        t["id"]
        for t in d["topics"]
        if t["kind"] != "checkpoint"
        and t["hours"] > 0
        and is_core(t, phase[t["phase"]])
        and not phase[t["phase"]].get("advanced")
    }
    rem = {i: by_id[i]["hours"] for i in in_plan}
    topics = {p["id"]: [t for t in d["topics"] if t["phase"] == p["id"] and t["id"] in in_plan] for p in order}

    def track_kind(p):
        return kind_of[p["track"]]

    def is_open(t):
        return rem.get(t["id"], 0) > 1e-6

    def ph_open(p):
        return any(is_open(t) for t in topics[p["id"]])

    def pre_ok(t):
        return all(x not in in_plan or not is_open(by_id[x]) for x in t.get("prerequisites", []))

    def fits(t, kind):
        return kind == "any" or t["kind"] == kind or (kind == "learn" and t["kind"] == "study")

    def lanes(month):
        non = [p for p in order if track_kind(p) not in ("fundamentals", "practice") and ph_open(p)]
        main = non[0] if non else None
        second = None
        if main:
            second = next(
                (p for p in non if p["track"] != main["track"] and (not gated or months[p["id"]][0] <= month)), main
            )
        fund = next((p for p in order if track_kind(p) == "fundamentals" and ph_open(p)), None)
        prac = next((p for p in order if track_kind(p) == "practice" and ph_open(p)), None)
        return {"main": main, "second": second, "fundamentals": fund, "practice": prac}

    def first_open_prerequisite(t, seen):
        if t["id"] in seen:
            return t
        seen.add(t["id"])
        p = next((by_id[x] for x in t.get("prerequisites", []) if x in in_plan and is_open(by_id[x])), None)
        return first_open_prerequisite(p, seen) if p else t

    def pick(pool, kind):
        o = [t for t in pool if is_open(t)]
        if not o:
            return None
        return (
            next((t for t in o if pre_ok(t) and fits(t, kind)), None)
            or next((t for t in o if pre_ok(t)), None)
            or first_open_prerequisite(o[0], set())
        )

    sch = d["schedule"]
    start = date.fromisoformat(sch["startDate"]) if sch.get("startDate") else date(2027, 1, 4)  # a Monday
    off = [(date.fromisoformat(b["from"]), date.fromisoformat(b["to"])) for b in sch.get("breaks", [])]
    first, last = {}, {}
    left = sum(rem.values())
    day = 0
    while day < 5000 and left > 1e-6:
        dt = start + timedelta(days=day)
        month = 1 + math.floor(day / MONTH_DAYS)
        if any(a <= dt <= b for a, b in off):
            day += 1
            continue
        for s in week.get(DAYS[dt.weekday()], []):
            lane = s["lane"]
            if lane == "write":
                continue
            h = s["hours"]
            while h > 1e-6:
                ln = lanes(month)
                ph = ln.get(lane) or ln["main"]
                if not ph:
                    break
                kind = s.get("prefer", "any")
                if lane == "second" and ln["second"] is ln["main"] and kind == "any":
                    kind = "build"
                if lane in ("fundamentals", "practice") and ln[lane]:
                    pool = [t for p in order if track_kind(p) == lane for t in topics[p["id"]]]
                else:
                    pool = topics[ph["id"]]
                t = pick(pool, kind)
                if not t:
                    break
                x = min(h, rem[t["id"]])
                rem[t["id"]] -= x
                h -= x
                left -= x
                first.setdefault(t["phase"], day)
                if not ph_open(phase[t["phase"]]):
                    last[t["phase"]] = day
        day += 1
    return first, last, day


def plan_months(d: dict, week: dict, topic_hours: float) -> tuple[dict[str, list[int]], list[str]]:
    """Months [start, end] for every phase; given months are kept. Returns (months, warnings)."""
    given = {p["id"]: p.get("months") for p in d["phases"]}
    if all(given.values()):
        return {k: list(v) for k, v in given.items()}, []

    def to_month(day):
        return 1 + math.floor(day / MONTH_DAYS)

    core = [p for p in d["phases"] if not p.get("advanced")]
    # pass 1 without gating gives every phase a start month; pass 2 gates the second lane on it
    months = {p["id"]: [1, 1] for p in d["phases"]}
    first, last, end = simulate(d, week, months, gated=False)
    for p in core:
        if p["id"] in first:
            months[p["id"]] = [to_month(first[p["id"]]), to_month(last.get(p["id"], end))]
    first, last, end = simulate(d, week, months, gated=True)
    for p in d["phases"]:
        if given[p["id"]]:
            months[p["id"]] = list(given[p["id"]])
        elif not p.get("advanced") and p["id"] in first:
            months[p["id"]] = [to_month(first[p["id"]]), to_month(last.get(p["id"], end))]
    # advanced phases follow the core path, one after another per track
    end_month = core_end(d, months)
    cursor: dict[str, int] = {}
    for p in d["phases"]:
        if p.get("advanced") and not given[p["id"]]:
            hours = sum(t.get("hours", 0) for t in d["topics"] if t["phase"] == p["id"])
            length = max(1, math.ceil(hours / max(1.0, topic_hours * 0.6) / 4.345))
            s = cursor.get(p["track"], end_month + 1)
            months[p["id"]] = [s, s + length - 1]
            cursor[p["track"]] = s + length
    warns = [
        f"phase '{p['id']}': no core hours, so it has no place in the schedule"
        for p in core
        if p["id"] not in first and not given[p["id"]]
    ]
    return months, warns


def core_end(d: dict, months: dict) -> int:
    return max((months[p["id"]][1] for p in d["phases"] if not p.get("advanced")), default=1)


def schedule_warnings(d: dict, week: dict) -> list[str]:
    have = {t["kind"] for t in d["tracks"]}
    used = {s["lane"] for ss in week.values() for s in ss}
    out = [
        f"week has {k} sessions but no {k} track; they go to the main track"
        for k in ("fundamentals", "practice")
        if k in used and k not in have
    ]
    out += [
        f"there is a {k} track but no {k} session in the week; its topics will never be scheduled"
        for k in ("fundamentals", "practice")
        if k in have and k not in used
    ]
    return out


# ---------------------------------------------------------------- output
def summary(d: dict, months: dict, weekly: float) -> str:
    phase = {p["id"]: p for p in d["phases"]}
    track_of = {p["id"]: p["track"] for p in d["phases"]}
    core = [t for t in d["topics"] if t["kind"] != "checkpoint" and is_core(t, phase[t["phase"]])]
    lines = [
        f"{d['title']}: {len(d['phases'])} phases, {sum(t['kind'] != 'checkpoint' for t in d['topics'])} topics, "
        f"{sum(t['hours'] for t in core):g} core hours, about {core_end(d, months)} months at {weekly:g} h/week"
    ]
    for tr in sorted(d["tracks"], key=lambda t: KIND_ORDER[t["kind"]]):
        lines.append(f"  {tr['name']:<28} {sum(t['hours'] for t in core if track_of[t['phase']] == tr['id']):>6g} h")
    lines.append("  phases:")
    for p in d["phases"]:
        m = months[p["id"]]
        lines.append(
            f"    {p['id']:<6} M{m[0]}-{m[1]:<3} {p['label']}: {p['title']}{' (advanced)' if p.get('advanced') else ''}"
        )
    return "\n".join(lines)


def run(d: dict, b: dict | None) -> tuple[list[str], list[str], dict | None]:
    """Check and plan. Returns (errors, warnings, planned roadmap or None)."""
    errs = [f"schema: {e}" for e in schema_check.check(d)]
    if not errs:
        errs = reference_errors(d)
    if b is not None:
        errs += (
            brief_errors(b, d)
            if not errs
            else [f"brief schema: {e}" for e in schema_check.check(b, schema_check.load_schema("brief"))]
        )
    if errs:
        return errs, [], None
    warns = content_warnings(d)
    week = d["schedule"].get("week") or auto_week(d)
    weekly = sum(s["hours"] for ss in week.values() for s in ss)
    topic_hours = weekly - sum(s["hours"] for ss in week.values() for s in ss if s["lane"] == "write")
    if topic_hours <= 0:
        return ["schedule has no study hours"], warns, None
    warns += schedule_warnings(d, week)
    months, w = plan_months(d, week, topic_hours)
    warns += w
    if b is not None:
        warns += brief_warnings(b, d, months)
    out = json.loads(json.dumps(d))
    for p in out["phases"]:
        p["months"] = months[p["id"]]
    out["schedule"]["week"] = week
    return [], warns, {"roadmap": out, "months": months, "weekly": weekly}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("roadmap", help="roadmap JSON file")
    ap.add_argument("--brief", help="the brief.json this roadmap was made from")
    ap.add_argument("--emit-json", help="write the roadmap with computed months and week here")
    ap.add_argument("--replan", action="store_true", help="ignore months already set and plan every phase again")
    ap.add_argument("--quiet", action="store_true", help="errors only")
    ap.add_argument("--no-summary", action="store_true")
    a = ap.parse_args(argv)

    def load(path):
        return json.loads(Path(path).read_text(encoding="utf-8"))

    try:
        d = load(a.roadmap)
        b = load(a.brief) if a.brief else None
    except (OSError, json.JSONDecodeError) as e:
        print(f"error: cannot read {e.filename if isinstance(e, OSError) else 'file'}: {e}", file=sys.stderr)
        return 1
    if a.replan and isinstance(d, dict):
        for p in d.get("phases") or []:
            if isinstance(p, dict):
                p.pop("months", None)
        sch = d.get("schedule")
        if isinstance(sch, dict) and sch.get("hoursPerDay"):
            sch.pop("week", None)  # derived from hoursPerDay; make it again
    errs, warns, res = run(d, b)
    if not a.quiet:
        for w in warns:
            print(f"warning: {w}", file=sys.stderr)
    for e in errs:
        print(f"error: {e}", file=sys.stderr)
    if errs:
        print(f"{len(errs)} error(s); nothing written.", file=sys.stderr)
        return 1
    if not a.quiet and not a.no_summary:
        print(summary(d, res["months"], res["weekly"]))
    if a.emit_json:
        Path(a.emit_json).write_text(json.dumps(res["roadmap"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
