#!/usr/bin/env python3
"""roadmap-anything checker and planner: validates a roadmap JSON and plans its months.

Validation has two stages. First the file must match references/roadmap.schema.json exactly
(scripts/schema_check.py): no unknown fields, right types and values. Then the rules a schema
cannot express: ids that refer to each other, prerequisite cycles, track-kind limits, one
checkpoint per phase, and content warnings.

    python3 build_roadmap.py roadmap.json                       validate and print the plan
    python3 build_roadmap.py roadmap.json --emit-json out.json  also write the JSON with the
                                                                computed months and week
    python3 build_roadmap.py roadmap.json --brief brief.json    also check the brief, and that
                                                                the roadmap agrees with it

The page itself is rendered by the UI kit (ui-kit/, npm run build:page). The JSON format is
described in references/schema.md. Exit code 1 means the file has errors; warnings never
stop it. Standard library only.
"""
from __future__ import annotations

import argparse, json, math, re, sys
from datetime import date, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import schema_check  # noqa: E402


DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
DAY_NAMES = {"mon": "Mon", "tue": "Tue", "wed": "Wed", "thu": "Thu", "fri": "Fri", "sat": "Sat", "sun": "Sun"}
JS_DOW = {"sun": 0, "mon": 1, "tue": 2, "wed": 3, "thu": 4, "fri": 5, "sat": 6}
MONTH_DAYS = 30.44

TRACK_KINDS = ("foundation", "main", "fundamentals", "practice")
MAIN_SLOTS = ["S", "R", "I", "G"]           # internal lane codes of main tracks 1-4
KIND_SLOT = {"foundation": "F", "fundamentals": "M", "practice": "P"}
STUDY_RUN_MAX = 3  # learn/study topics in a row before a warning
TOPIC_KINDS = {"learn": "learn", "build": "build", "study": "math", "checkpoint": "mile"}
TIERS = {"core": None, "advanced": "adv", "optional": "opt"}
LANES = {"main": "main", "second": "second", "fundamentals": "math", "practice": "practice", "write": "write"}
LANE_CARD = {"main": ("c-s", "Main track"), "practice": ("c-p", "Practice"), "second": ("c-r", "Second track"),
             "fundamentals": ("c-m", "Fundamentals"), "write": ("c-w", "Write-up")}
PREFER = ("learn", "build", "any")

DEFAULT_LABELS = {
    "goals": "Goals", "goal": "goal", "goalsAll": "All goals",
    "kinds": {"learn": "Learn", "build": "Build", "study": "Study", "checkpoint": "Checkpoint"},
    "milestonesRow": "Milestones", "primaryPath": "Primary goal path",
    "dodBar": "Tick a question only when you can answer it clearly, without notes.",
}


class Report:
    def __init__(self):
        self.errors: list[str] = []
        self.warnings: list[str] = []

    def err(self, msg): self.errors.append(msg)
    def warn(self, msg): self.warnings.append(msg)


def r1(x: float) -> float:
    return round(x * 2) / 2


# ---------------------------------------------------------------- validation
def validate(d: dict, rep: Report) -> None:
    for e in schema_check.check(d):
        rep.err(f"schema: {e}")
    if rep.errors:
        return  # the checks below assume the schema holds
    for k in ("title", "tracks", "phases", "topics"):
        if not d.get(k):
            rep.err(f"missing required field '{k}'")
    if rep.errors:
        return

    def uniq(items, what):
        seen = set()
        for it in items:
            i = it.get("id")
            if not isinstance(i, str) or not re.fullmatch(r"[A-Za-z0-9_-]{1,40}", i):
                rep.err(f"{what} id {i!r} must be 1-40 letters, digits, '-' or '_'")
            elif i in seen:
                rep.err(f"duplicate {what} id '{i}'")
            seen.add(i)
        return seen

    track_ids = uniq(d["tracks"], "track")
    phase_ids = uniq(d["phases"], "phase")
    topic_ids = uniq(d["topics"], "topic")
    goal_ids = uniq(d.get("goals", []), "goal")

    kinds = [t.get("kind") for t in d["tracks"]]
    for t in d["tracks"]:
        if t.get("kind") not in TRACK_KINDS:
            rep.err(f"track '{t.get('id')}': kind must be one of {', '.join(TRACK_KINDS)}")
        if not t.get("name"):
            rep.err(f"track '{t.get('id')}': missing name")
    for k, mx in (("foundation", 1), ("fundamentals", 1), ("practice", 1), ("main", 4)):
        if kinds.count(k) > mx:
            rep.err(f"at most {mx} track(s) of kind '{k}' (found {kinds.count(k)})")
    if kinds.count("main") < 1:
        rep.err("at least one track of kind 'main' is needed")

    for p in d["phases"]:
        pid = p.get("id")
        if p.get("track") not in track_ids:
            rep.err(f"phase '{pid}': unknown track '{p.get('track')}'")
        for k in ("label", "title", "summary"):
            if not p.get(k):
                rep.err(f"phase '{pid}': missing '{k}'")
        m = p.get("months")
        if m is not None and not (isinstance(m, list) and len(m) == 2 and all(isinstance(x, int) and x >= 1 for x in m) and m[0] <= m[1]):
            rep.err(f"phase '{pid}': months must be [start, end] with 1 <= start <= end")
        for g in p.get("goals", []):
            if g not in goal_ids:
                rep.err(f"phase '{pid}': unknown goal '{g}'")
        dod = p.get("definitionOfDone") or []
        if not dod:
            rep.warn(f"phase '{pid}': no definitionOfDone questions")
        elif len(dod) > 8:
            rep.warn(f"phase '{pid}': {len(dod)} definition-of-done questions; 3-6 read best")

    per_phase: dict[str, list] = {}
    for t in d["topics"]:
        tid = t.get("id")
        if t.get("phase") not in phase_ids:
            rep.err(f"topic '{tid}': unknown phase '{t.get('phase')}'")
        per_phase.setdefault(t.get("phase"), []).append(t)
        kind = t.get("kind", "learn")
        if kind not in TOPIC_KINDS:
            rep.err(f"topic '{tid}': kind must be one of {', '.join(TOPIC_KINDS)}")
        if t.get("tier", "core") not in TIERS:
            rep.err(f"topic '{tid}': tier must be core, advanced or optional")
        if not t.get("title"):
            rep.err(f"topic '{tid}': missing title")
        h = t.get("hours", 0)
        if kind != "checkpoint":
            if not isinstance(h, (int, float)) or h <= 0:
                rep.err(f"topic '{tid}': hours must be a positive number")
            elif h > 40:
                rep.warn(f"topic '{tid}': {h} h is long; split topics over ~30 h")
            if not t.get("steps"):
                rep.warn(f"topic '{tid}': no steps; the Today panel cannot show a next step")
            if not t.get("resources"):
                rep.warn(f"topic '{tid}': no resources")
        if not t.get("doneWhen"):
            rep.warn(f"topic '{tid}': no doneWhen condition")
        for k in ("prerequisites", "usedBy"):
            for x in t.get(k, []):
                if x not in topic_ids:
                    rep.err(f"topic '{tid}': {k} names unknown topic '{x}'")
                if x == tid:
                    rep.err(f"topic '{tid}': lists itself in {k}")
        for g in t.get("goals", []):
            if g not in goal_ids:
                rep.err(f"topic '{tid}': unknown goal '{g}'")
        for r in t.get("resources", []):
            if not isinstance(r, dict) or not r.get("title"):
                rep.err(f"topic '{tid}': each resource needs a title")
            elif r.get("url") and not str(r["url"]).startswith("https://"):
                rep.warn(f"topic '{tid}': resource '{r['title']}' url is not https")
        # recall: questions for spaced review in the UI kit's review queue
        rc = t.get("recall")
        if rc is not None:
            if not isinstance(rc, list) or not all(isinstance(x, dict) and x.get("q") for x in rc):
                rep.err(f"topic '{tid}': recall must be a list of {{\"q\": ..., \"a\": ...}} objects")
            elif len(rc) > 6:
                rep.warn(f"topic '{tid}': {len(rc)} recall questions; 2-4 review best")

    for p in d["phases"]:
        ts = per_phase.get(p.get("id"), [])
        if not [t for t in ts if t.get("kind") != "checkpoint"]:
            rep.err(f"phase '{p.get('id')}': has no topics")
        if sum(1 for t in ts if t.get("kind") == "checkpoint") > 1:
            rep.err(f"phase '{p.get('id')}': at most one checkpoint")
        # study and practice should alternate in list order (the path map and the planner follow it)
        default_tier = "advanced" if p.get("advanced") else "core"
        run: list = []
        for t in ts + [{"kind": "build"}]:
            if t.get("kind") == "checkpoint" or t.get("tier", default_tier) != "core":
                continue
            if t.get("kind", "learn") in ("learn", "study"):
                run.append(t.get("id"))
                continue
            if len(run) >= STUDY_RUN_MAX:
                rep.warn(f"phase '{p.get('id')}': {len(run)} study topics in a row ({', '.join(run)}); "
                         "put a build topic between them so study and practice alternate")
            run = []

    # prerequisite cycles
    pre = {t["id"]: [x for x in t.get("prerequisites", []) if x in topic_ids] for t in d["topics"] if "id" in t}
    state: dict[str, int] = {}
    def visit(n, path):
        if state.get(n) == 1:
            rep.err("prerequisite cycle: " + " -> ".join(path + [n])); return
        if state.get(n) == 2:
            return
        state[n] = 1
        for m in pre.get(n, []):
            visit(m, path + [n])
        state[n] = 2
    for n in pre:
        visit(n, [])

    for g in d.get("goals", []):
        for k in ("title", "why"):
            if not g.get(k):
                rep.err(f"goal '{g.get('id')}': missing '{k}'")
        for req in g.get("requirements", []):
            for x in req.get("topics", []):
                if x not in topic_ids:
                    rep.err(f"goal '{g.get('id')}': requirement '{req.get('label')}' names unknown topic '{x}'")
    if d.get("primaryGoal") and d["primaryGoal"] not in goal_ids:
        rep.err(f"primaryGoal '{d['primaryGoal']}' is not a goal id")
    for m in d.get("milestones", []):
        for x in m.get("afterPhases", []):
            if x not in phase_ids:
                rep.err(f"milestone '{m.get('label')}': unknown phase '{x}'")

    sch = d.get("schedule") or {}
    if not sch.get("week") and not sch.get("hoursPerDay"):
        rep.err("schedule needs 'hoursPerDay' or 'week'")
    for day, sessions in (sch.get("week") or {}).items():
        if day not in DAYS:
            rep.err(f"schedule.week: unknown day '{day}'")
        for s in sessions:
            if s.get("lane") not in LANES:
                rep.err(f"schedule.week.{day}: lane must be one of {', '.join(LANES)}")
            if not isinstance(s.get("hours"), (int, float)) or s["hours"] <= 0:
                rep.err(f"schedule.week.{day}: hours must be positive")
            if s.get("prefer", "any") not in PREFER:
                rep.err(f"schedule.week.{day}: prefer must be learn, build or any")
    for day, v in (sch.get("when") or {}).items():
        if day not in DAYS or not isinstance(v, str):
            rep.err(f"schedule.when: '{day}' must be a day (mon..sun) with a text like \"19:30 at the desk\"")
    for b in sch.get("breaks", []):
        if b["to"] < b["from"]:
            rep.err(f"schedule.breaks: '{b.get('label', b['from'])}' ends ({b['to']}) before it starts ({b['from']})")
        elif sch.get("startDate") and b["to"] < sch["startDate"]:
            rep.warn(f"schedule.breaks: '{b.get('label', b['from'])}' is over before the plan starts ({sch['startDate']})")
    for day, h in (sch.get("hoursPerDay") or {}).items():
        if day not in DAYS or not isinstance(h, (int, float)) or h < 0:
            rep.err(f"schedule.hoursPerDay: bad entry {day}={h!r}")


# ---------------------------------------------------------------- brief
def check_brief(b: dict, d: dict, rm: dict, rep: Report) -> None:
    """The brief must match its schema, and the roadmap must agree with what the brief asked for."""
    errs = schema_check.check(b, schema_check.load_schema("brief"))
    for e in errs:
        rep.err(f"brief schema: {e}")
    if errs:
        return
    t, sch = b["time"], d["schedule"]
    days = {k: float(v) for k, v in t["days"].items() if v > 0}
    if abs(sum(days.values()) - t["hoursPerWeek"]) > 0.01:
        rep.err(f"brief: time.days add up to {sum(days.values()):g} h, but time.hoursPerWeek is {t['hoursPerWeek']:g}")
    planned = {k: float(v) for k, v in (sch.get("hoursPerDay") or {}).items() if v > 0} if sch.get("hoursPerDay") else \
        {k: sum(s["hours"] for s in v) for k, v in (sch.get("week") or {}).items() if v}
    if {k: round(v, 2) for k, v in planned.items()} != {k: round(v, 2) for k, v in days.items()}:
        rep.err(f"roadmap schedule ({_days(planned)}) differs from brief time.days ({_days(days)})")
    for key in ("when", "startDate", "breaks"):
        if (t.get(key) or None) != (sch.get(key) or None):
            rep.err(f"roadmap schedule.{key} differs from brief time.{key}")
    if b.get("language", "en") != d.get("language", "en"):
        rep.err(f"roadmap language '{d.get('language', 'en')}' differs from brief language '{b.get('language', 'en')}'")
    if "theme" in b["output"] and b["output"]["theme"] != d.get("theme"):
        rep.err("roadmap theme differs from brief output.theme")
    kinds = {tr["kind"] for tr in d["tracks"]}
    for k, on in (b.get("shape", {}).get("tracks") or {}).items():
        if on != (k in kinds):
            rep.err(f"brief shape.tracks.{k} is {str(on).lower()}, but the roadmap {'has no' if on else 'has a'} {k} track")
    gtype = b["goal"]["type"]
    if gtype == "career" and not d.get("goals"):
        rep.warn("brief goal.type is career, but the roadmap has no goals (role cards)")
    if gtype == "exam" and not d.get("milestones"):
        rep.warn("brief goal.type is exam, but the roadmap has no milestone for the exam")
    dl = b.get("deadline", "none")
    if dl != "none" and t.get("startDate"):
        core_end = max((p["m"][1] for p in rm["phases"] if not p.get("adv")), default=1)
        end = date.fromisoformat(t["startDate"]) + timedelta(days=round(core_end * MONTH_DAYS))
        if end.isoformat() > dl:
            rep.warn(f"the core path ends about {end.isoformat()}, after the deadline {dl}: cut scope, add hours or move the date")


def _days(h: dict) -> str:
    return ", ".join(f"{k} {v:g}" for k, v in sorted(h.items(), key=lambda kv: DAYS.index(kv[0]))) or "none"


# ---------------------------------------------------------------- weekly rhythm
def auto_week(d: dict) -> dict:
    """Turn hours per day into lane sessions: whole days per lane, long main days as build blocks."""
    sch = d["schedule"]
    per_day = {k: float(v) for k, v in sch["hoursPerDay"].items() if v > 0}
    kinds = {t["kind"] for t in d["tracks"]}
    nmain = sum(1 for t in d["tracks"] if t["kind"] == "main")
    wu = sch.get("writeUp")
    week: dict[str, list] = {k: [] for k in DAYS}
    # the write-up takes its hours from the last study day of the week
    if wu and wu.get("hours", 0) > 0 and per_day:
        wday = wu.get("day") or [k for k in DAYS if k in per_day][-1]
        if per_day.get(wday, 0) >= wu["hours"]:
            week[wday].append({"lane": "write", "hours": wu["hours"], "label": "Write-up"})
            per_day[wday] -= wu["hours"]
    total = sum(per_day.values())
    share = {"main": 0.45, "second": 0.2 if nmain > 1 else 0.0,
             "fundamentals": 0.2 if "fundamentals" in kinds else 0.0,
             "practice": 0.15 if "practice" in kinds else 0.0}
    s = sum(share.values())
    budget = {k: total * v / s for k, v in share.items() if v > 0}
    for day in sorted((k for k in per_day if per_day[k] > 0), key=lambda k: (-per_day[k], DAYS.index(k))):
        lane = max(budget, key=lambda k: (budget[k], k == "main"))
        h = per_day[day]
        budget[lane] -= h
        prefer, label = {"main": ("build", "Long build block") if h >= 3 else ("learn", "Reading and exercises"),
                         "second": ("build", "Build session"),
                         "fundamentals": ("any", "Fundamentals"),
                         "practice": ("any", "Practice")}[lane]
        week[day].insert(0, {"lane": lane, "hours": h, "label": label, "prefer": prefer})
    return {k: v for k, v in week.items() if v}


def compile_rhythm(week: dict, lane_names: dict) -> tuple[dict, dict, float, float]:
    names = {k: lane_names.get(k, v[1]) for k, v in LANE_CARD.items()}
    rh = {i: [] for i in range(7)}
    lane_h: dict[str, float] = {}
    days = []
    for day in DAYS:
        sessions = week.get(day, [])
        texts = []
        for s in sessions:
            lane = s["lane"]
            kind = None if lane == "write" else s.get("prefer", "any")
            label = s.get("label") or names[lane]
            rh[JS_DOW[day]].append([LANES[lane], kind, s["hours"], label])
            lane_h[lane] = lane_h.get(lane, 0) + s["hours"]
            texts.append(s.get("text") or (label if lane == "write" else f"{names[lane]}: {label}"))
        h = sum(s["hours"] for s in sessions)
        days.append({"name": DAY_NAMES[day], "h": h, "text": ", ".join(texts) if texts else "Rest"})
    order = ["main", "practice", "second", "fundamentals", "write"]
    card = {"lanes": [{"cls": LANE_CARD[l][0], "name": names[l], "h": lane_h[l]} for l in order if lane_h.get(l)],
            "days": days}
    weekly = sum(lane_h.values())
    return rh, card, weekly, weekly - lane_h.get("write", 0)


# ---------------------------------------------------------------- planner (port of the page's simulate)
def simulate(phases, nodes, rhythm, gated: bool, start: date | None = None, breaks=()):
    """Plan day by day. With a start date, days inside a break get no study time."""
    by_id = {n["id"]: n for n in nodes}
    order = [p for p in phases if not p.get("adv")]
    if gated:
        order = sorted(order, key=lambda p: (p["m"][0], p["m"][1], phases.index(p)))
    in_plan = {n["id"] for n in nodes if n["k"] != "mile" and not n.get("tr") and n["h"] > 0
               and not next(p for p in phases if p["id"] == n["ph"]).get("adv")}
    rem = {i: by_id[i]["h"] for i in in_plan}
    topics = {p["id"]: [n for n in nodes if n["ph"] == p["id"] and n["id"] in in_plan] for p in order}
    track_of = {n["id"]: next(p["tr"] for p in phases if p["id"] == n["ph"]) for n in nodes}
    is_open = lambda n: rem.get(n["id"], 0) > 1e-6
    ph_open = lambda p: any(is_open(n) for n in topics[p["id"]])
    pre_ok = lambda n: all(x not in in_plan or not is_open(by_id[x]) for x in n.get("pre", []))
    fit = lambda n, k: k == "any" or n["k"] == k or (k == "learn" and n["k"] == "math")

    def lanes(month):
        non = [p for p in order if p["tr"] not in ("M", "P") and ph_open(p)]
        main = non[0] if non else None
        second = None
        if main:
            second = next((p for p in non if p["tr"] != main["tr"] and (not gated or p["m"][0] <= month)), main)
        math_ = next((p for p in order if p["tr"] == "M" and ph_open(p)), None)
        prac = next((p for p in order if p["tr"] == "P" and ph_open(p)), None)
        return main, second, math_, prac

    def resolve(n, seen):
        if n["id"] in seen:
            return n
        seen.add(n["id"])
        p = next((by_id[x] for x in n.get("pre", []) if x in in_plan and is_open(by_id[x])), None)
        return resolve(p, seen) if p else n

    def pick(pool, kind):
        o = [n for n in pool if is_open(n)]
        if not o:
            return None
        return (next((n for n in o if pre_ok(n) and fit(n, kind)), None)
                or next((n for n in o if pre_ok(n)), None) or resolve(o[0], set()))

    pS, pE = {}, {}
    left = sum(rem.values())
    start = start or date(2027, 1, 4)  # without a start date only the weekday pattern matters
    off = [(date.fromisoformat(b["from"]), date.fromisoformat(b["to"])) for b in breaks]
    day = 0
    while day < 5000 and left > 1e-6:
        dt = start + timedelta(days=day)
        month = 1 + math.floor(day / MONTH_DAYS)
        if any(a <= dt <= b for a, b in off):
            day += 1
            continue
        for role, kind0, h0, _ in rhythm[(dt.weekday() + 1) % 7]:
            if role == "write":
                continue
            h = h0
            while h > 1e-6:
                main, second, math_, prac = lanes(month)
                ph = {"math": math_, "practice": prac, "main": main}.get(role, second) or main
                if not ph:
                    break
                kind = kind0
                if role == "second" and second is main and kind == "any":
                    kind = "build"
                if role == "math" and math_:
                    pool = [n for p in order if p["tr"] == "M" for n in topics[p["id"]]]
                elif role == "practice" and prac:
                    pool = [n for p in order if p["tr"] == "P" for n in topics[p["id"]]]
                else:
                    pool = topics[ph["id"]]
                n = pick(pool, kind)
                if not n:
                    break
                x = min(h, rem[n["id"]])
                rem[n["id"]] -= x; h -= x; left -= x
                pS.setdefault(n["ph"], day)
                if not ph_open(next(p for p in order if p["id"] == n["ph"])):
                    pE[n["ph"]] = day
        day += 1
    return pS, pE, day


def assign_months(d, phases, nodes, rhythm, topic_hours, rep):
    given = {p["id"]: p.get("months") for p in d["phases"]}
    sch = d["schedule"]
    start = date.fromisoformat(sch["startDate"]) if sch.get("startDate") else None
    breaks = sch.get("breaks", [])
    if all(given[p["id"]] for p in phases):
        for p in phases:
            p["m"] = list(given[p["id"]])
        return
    pS, pE, end = simulate(phases, nodes, rhythm, gated=False, start=start, breaks=breaks)
    for p in phases:
        if not p.get("adv") and p["id"] in pS:
            p["m"] = [1 + math.floor(pS[p["id"]] / MONTH_DAYS), 1 + math.floor(pE.get(p["id"], end) / MONTH_DAYS)]
    for p in phases:  # second pass with the lane gating that the page itself uses
        p.setdefault("m", [1, 1])
    pS, pE, end = simulate(phases, nodes, rhythm, gated=True, start=start, breaks=breaks)
    for p in phases:
        if given[p["id"]]:
            p["m"] = list(given[p["id"]])
        elif not p.get("adv") and p["id"] in pS:
            p["m"] = [1 + math.floor(pS[p["id"]] / MONTH_DAYS), 1 + math.floor(pE.get(p["id"], end) / MONTH_DAYS)]
    core_end = max((p["m"][1] for p in phases if not p.get("adv")), default=1)
    cursor: dict[str, int] = {}
    for p in phases:
        if p.get("adv") and not given[p["id"]]:
            hrs = sum(n["h"] for n in nodes if n["ph"] == p["id"])
            dur = max(1, math.ceil(hrs / max(1.0, topic_hours * 0.6) / 4.345))
            s = cursor.get(p["tr"], core_end + 1)
            p["m"] = [s, s + dur - 1]
            cursor[p["tr"]] = s + dur
    for p in phases:
        if not p.get("adv") and p["id"] not in pS and not given[p["id"]]:
            rep.warn(f"phase '{p['id']}': no core hours, so it has no place in the schedule")


# ---------------------------------------------------------------- compile
def compile_roadmap(d: dict, rep: Report) -> dict:
    labels = json.loads(json.dumps(DEFAULT_LABELS))
    for k, v in (d.get("labels") or {}).items():
        if k == "kinds":
            labels["kinds"].update(v)
        else:
            labels[k] = v
    labels["kinds"] = {TOPIC_KINDS[k]: v for k, v in labels["kinds"].items() if k in TOPIC_KINDS}

    slots, tracks, mains = {}, [], iter(MAIN_SLOTS)
    used_tabs = set()
    for t in d["tracks"]:
        slot = KIND_SLOT.get(t["kind"]) or next(mains)
        slots[t["id"]] = slot
        tab = None
        if t["kind"] != "foundation":
            tab = re.sub(r"[^a-z0-9]", "", t["id"].lower()) or slot.lower()
            while tab in used_tabs or tab in ("overview", "roles", "schedule", "map"):
                tab += "x"
            used_tabs.add(tab)
        tracks.append({"slot": slot, "id": t["id"], "name": t["name"], "short": t.get("short"),
                       "kind": t["kind"], "fork": t.get("description"), "tab": tab})
    # page order: foundation, main tracks, fundamentals, practice
    rank = {"foundation": 0, "main": 1, "fundamentals": 2, "practice": 3}
    tracks.sort(key=lambda t: rank[t["kind"]])

    goal_ids = [g["id"] for g in d.get("goals", [])]
    phases = []
    for p in d["phases"]:
        ph = {"id": p["id"], "tr": slots[p["track"]], "n": p["label"], "t": p["title"], "g": p["summary"],
              "ro": p.get("goals") or goal_ids, "dod": p.get("definitionOfDone", [])}
        if p.get("advanced"):
            ph["adv"] = True
        phases.append(ph)
    adv_phase = {p["id"] for p in phases if p.get("adv")}

    nodes, overrides = [], {}
    for t in d["topics"]:
        n = {"id": t["id"], "ph": t["phase"], "k": TOPIC_KINDS[t.get("kind", "learn")], "t": t["title"],
             "h": 0 if t.get("kind") == "checkpoint" else t["hours"],
             "w": t.get("what", ""), "y": t.get("why", ""), "pre": t.get("prerequisites", []),
             "s": t.get("steps", []), "dw": t.get("doneWhen", ""),
             "r": [[r["title"], r.get("url", ""), r.get("note", "")] for r in t.get("resources", [])]}
        if t.get("outOfScope"):
            n["x"] = t["outOfScope"]
        if t.get("usedBy"):
            n["f"] = t["usedBy"]
        tier = TIERS[t.get("tier") or ("advanced" if t["phase"] in adv_phase else "core")]
        if tier:
            n["tr"] = tier
        if t.get("goals"):
            overrides[t["id"]] = t["goals"]
        nodes.append(n)

    sch = d["schedule"]
    week = sch.get("week") or auto_week(d)
    rhythm, card, weekly, topic_hours = compile_rhythm(week, sch.get("laneNames") or {})
    if topic_hours <= 0:
        rep.err("schedule has no study hours")
        return {}
    have = {t["kind"] for t in d["tracks"]}
    lanes_used = {s["lane"] for ss in week.values() for s in ss}
    if "fundamentals" in lanes_used and "fundamentals" not in have:
        rep.warn("week has fundamentals sessions but no fundamentals track; they go to the main track")
    if "practice" in lanes_used and "practice" not in have:
        rep.warn("week has practice sessions but no practice track; they go to the main track")
    for k in ("fundamentals", "practice"):
        if k in have and k not in lanes_used:
            rep.warn(f"there is a {k} track but no {k} session in the week; its topics will never be scheduled")

    assign_months(d, phases, nodes, rhythm, topic_hours, rep)

    wu = sch.get("writeUp") or {}
    goals = []
    for g in d.get("goals", []):
        goals.append({"id": g["id"], "t": g["title"], "team": g.get("subtitle", ""), "fit": g.get("tag", "Goal"),
                      "why": g["why"], "pay": g.get("meta"), "url": g.get("url"),
                      "req": [[r["label"], r.get("topics", [])] for r in g.get("requirements", [])]})
    milestones = []
    for m in d.get("milestones", []):
        milestones.append([m["label"], m.get("afterPhases", [])])

    write_h = weekly - topic_hours
    notes = dict(d.get("notes") or {})
    notes.setdefault("schedule", (
        f"This schedule assumes about {weekly:g} hours each week"
        + (f": {topic_hours:g} topic hours and a {write_h:g}-hour write-up." if write_h else ".")
        + " The planner calculates the bars from the hours of each topic, so the bars move when you tick work done or skip topics."
        + " The blue line shows today. Dashed bars are advanced topics."
        + (" The red lines mark the milestones." if milestones else "")))
    notes.setdefault("goals", f"Each card connects a {labels['goal']} to the topics in this plan. "
                     f"The fit value is the percentage of the core hours for that {labels['goal']} that you completed.")
    notes.setdefault("footer", "Hours are estimates. Rebuild the plan when your time or goals change.")
    rates = sch.get("paceRates") or [r1(weekly * 0.75), weekly, r1(weekly * 1.25)]

    return {
        "title": d["title"], "tracks": tracks, "phases": phases, "nodes": nodes, "goals": goals,
        "goalOverrides": overrides, "primaryGoal": d.get("primaryGoal") or (goal_ids[0] if goal_ids else None),
        "milestones": milestones, "labels": labels, "rhythm": rhythm, "rhythmCard": card,
        "rhythmNote": sch.get("note", ""), "weeklyHours": weekly, "topicHours": topic_hours,
        "paceRates": rates[:3],
        "writeUp": {"title": wu.get("title", "Write a short note about what you learned this week"),
                    "note": wu.get("note", "")},
        "about": d.get("about") or {}, "notes": notes,
        "_week": week,
    }


def summary(rm: dict) -> str:
    nodes = rm["nodes"]
    core = [n for n in nodes if n["k"] != "mile" and not n.get("tr")]
    by_slot = {}
    for n in core:
        slot = next(p["tr"] for p in rm["phases"] if p["id"] == n["ph"])
        by_slot[slot] = by_slot.get(slot, 0) + n["h"]
    end = max((p["m"][1] for p in rm["phases"] if not p.get("adv")), default=0)
    lines = [f"{rm['title']}: {len(rm['phases'])} phases, {len([n for n in nodes if n['k'] != 'mile'])} topics, "
             f"{sum(n['h'] for n in core):g} core hours, about {end} months at {rm['weeklyHours']:g} h/week"]
    for t in rm["tracks"]:
        lines.append(f"  {t['name']:<28} {by_slot.get(t['slot'], 0):>6g} h")
    lines.append("  phases:")
    for p in rm["phases"]:
        lines.append(f"    {p['id']:<6} M{p['m'][0]}-{p['m'][1]:<3} {p['n']}: {p['t']}{' (advanced)' if p.get('adv') else ''}")
    return "\n".join(lines)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("roadmap", help="roadmap JSON file")
    ap.add_argument("--check", action="store_true", help="validate and print the plan (the default; kept for old commands)")
    ap.add_argument("--emit-json", help="write the normalized roadmap JSON, with computed months and week")
    ap.add_argument("--brief", help="the brief.json this roadmap was made from: check it and that the roadmap agrees")
    ap.add_argument("--quiet", action="store_true")
    a = ap.parse_args(argv)

    try:
        d = json.loads(Path(a.roadmap).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as e:
        print(f"error: cannot read {a.roadmap}: {e}", file=sys.stderr)
        return 1
    rep = Report()
    validate(d, rep)
    rm = {} if rep.errors else compile_roadmap(d, rep)
    if a.brief and not rep.errors:
        try:
            check_brief(json.loads(Path(a.brief).read_text(encoding="utf-8")), d, rm, rep)
        except (OSError, json.JSONDecodeError) as e:
            rep.err(f"cannot read brief {a.brief}: {e}")
    for w in rep.warnings:
        print(f"warning: {w}", file=sys.stderr)
    for e in rep.errors:
        print(f"error: {e}", file=sys.stderr)
    if rep.errors:
        print(f"{len(rep.errors)} error(s); nothing written.", file=sys.stderr)
        return 1
    if not a.quiet:
        print(summary(rm))
    if a.emit_json:
        nd = json.loads(json.dumps(d))
        for p, c in zip(nd["phases"], rm["phases"]):
            p["months"] = c["m"]
        nd.setdefault("schedule", {})["week"] = rm["_week"]
        Path(a.emit_json).write_text(json.dumps(nd, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
