---
name: roadmap-anything
description: Builds an interactive, self-paced learning roadmap for any topic (a language, a career switch, an instrument, an exam, a craft) from a short interview, delivered as one HTML page, a Claude artifact with synced progress, or an Astro project that updates with the UI kit. Tracks, phases, topics with steps and "done when" checks, a day-by-day plan with breaks, progress tracking and optional goals. Use when someone asks for a roadmap, study plan, learning path or curriculum, or asks to update, extend, rebalance, restyle or re-deliver a roadmap that this skill made.
---

# roadmap-anything

Turns a topic and a short interview into a roadmap page with four views: **Today** (next step per
session), **Roadmap** (tracks as lanes of phases), **Plan** (weekly review, rhythm, timeline) and
**Goals**. Progress is saved in the browser.

A roadmap is one folder, two files, one CLI:

```
<slug>/brief.json     what the person asked for   references/brief.schema.json
<slug>/roadmap.json   the plan                    references/roadmap.schema.json

node <skill>/scripts/roadmap.mjs check   <slug>                  check both, plan the months, write them back
node <skill>/scripts/roadmap.mjs page    <slug>                  check, then build <slug>/roadmap.html
node <skill>/scripts/roadmap.mjs project <dir> <slug> [<slug>…]  check, then create or update an Astro project
```

Needs `python3` 3.9+ and Node 20+.

## The hard rule

The schemas are contracts. Read the schema (and `references/schema.md`) before writing either file.

- Only fields the schema lists, with exact names, types and values. Never invent one. If something
  has no field, use an existing text field (`what`, `why`, `outOfScope`, `learner.notes`) or say
  the page can't show it.
- The roadmap must agree with the brief: days, hours, `when`, start date, breaks, language, theme, tracks.
- Run `check` after every change and fix every `error:`. Never deliver a roadmap that fails. Never
  edit the schemas, checkers or kit to get past it.
- If a request needs a new field, stop and say so: that is a change to the skill, not the roadmap.

## Workflow

1. **Intake** (`references/intake.md`): four rounds, at most four questions each, with defaults.
   Skip what the request answers. Write `brief.json` (`"schemaVersion": 1`) and `check` after each round.
2. **Outline** (under 25 lines) for approval: tracks, phases with one-line summary and hours,
   total months, goals, what placement removed, defaults used. Skip for small plans (under 60 h)
   or "just build it".
3. **Write** `roadmap.json` per `references/authoring.md`, in the style of `examples/japanese-n4/`.
   From the brief: `schedule.hoursPerDay` ← `time.days`; `when`, `startDate`, `breaks` ← `time`;
   `language`; `theme` ← `output.theme`; `learner` ← `goal`, `start`. Placement: `known` → `tier:
   "optional"`, `partial` → fewer hours. Leave out `months` and `schedule.week` (`check` plans them).
   For big roadmaps, write and check one phase at a time.
4. **Verify resources**: confirm every URL is the thing named. Drop what you can't confirm. Never invent URLs.
5. **Check.** Errors name the place (`schema: $.topics[12](raft): missing required field 'doneWhen'`).
   Fix warnings that matter. If the core path ends after the deadline, agree on cutting scope,
   adding hours or moving the date, and record it in the brief's `changes`.
6. **Deliver** by `output.type`:
   - **page**: `page <slug>`, attach `<slug>/roadmap.html`.
   - **artifact**: `page <slug>`, then publish (below).
   - **astro**: `project <output.astro.dir> <slug> --hosting <output.astro.hosting>`, then
     `npm install && npm run build` in the project to prove it builds.

   Then say in 2–3 lines: total hours and months, the first week's sessions, and (without a start
   date) to set "Started on" at the top.

## Later requests

Change the brief first (the field, plus `{"on": "<today>", "change": "<what and why>"}` in
`changes`), then the roadmap, then `check`, then deliver as before. `check` replans months;
`--keep-months` keeps them.

| They ask | Change |
|---|---|
| Add a track/phase/topic, shorter, deeper | Topics and phases; move tiers (`core`, `advanced`, `optional`); split or merge |
| "I already know X" | Offer the placement check; set `start.placement`; mark topics `tier: "optional"` |
| Fewer hours, other days or times | Brief `time.days`, `hoursPerWeek`, `when`; roadmap `schedule.hoursPerDay`, `when` |
| Away from … to …, starting later | `time.breaks` / `time.startDate`, same in `schedule` |
| Behind, or a weekly-review choice | Lighter week: the page applies it itself; change hours only if they want it for good. Move optional later: `tier: "optional"`. Later end: `deadline`. Plans run late; never frame it as failure |
| They paste "Please update my roadmap …" | A request the page wrote (weekly review). Its change, forecast and when-and-where are the person's; apply them as above. Keep `key` |
| They lost progress, or use a new device | "Your data" in the page's top bar: download a backup, restore it on the other device. An artifact syncs by itself |
| Another look | `output.theme` and `theme` |
| Another language | `language` in both; translate text; keep ids and `key` |
| Another delivery | `output.type` (`output.astro`). Same slug for an artifact, same folder for a project |
| Add to my Astro project | `project <dir> <slug>`; the start page becomes an index |
| Newest design | `project <dir>` with no folders, or `npm update roadmap-ui-kit` in the project; then build |
| The plan as data | Give them both JSON files |
| Move from the older page design | Write a brief, deliver with the same `key`: the new page takes over progress |

Never change `key` (or the title, without a `key`) of a roadmap in use: progress is stored under it.

## Publishing an artifact

1. Publish `roadmap.html` as `index.html`, titled with the roadmap title.
2. Declare `db` with rules `[{"path": "", "read": "view", "write": "admin"}]` so progress syncs
   across devices.
3. Republish changes to the same slug; never a second artifact.

Without artifact tools, offer a page or an Astro project.

## Files

| Path | What |
|---|---|
| `scripts/roadmap.mjs` | The CLI (no arguments prints usage) |
| `references/*.schema.json` | The contracts |
| `references/intake.md` | The interview, each question mapped to a brief field |
| `references/schema.md` | The roadmap fields, with examples |
| `references/authoring.md` | How to write the content |
| `references/learning-science.md` | The research behind the page; read before changing a widget's behaviour |
| `examples/japanese-n4/` | A complete example: copy its style and depth |
| `ui-kit/` | The renderer and `roadmap-ui-kit` package. Never edit it for one roadmap |

## Limits of the page

- Tracks: at most 1 `foundation`, 1–4 `main`, 1 `fundamentals`, 1 `practice`.
- At most one checkpoint per phase. Topic kinds: learn, study, build, checkpoint.
- Months are 30.44 days; the planner works day by day.
- Page labels are English; `language` sets the content language.
- Local first: progress lives in the browser (page, project), synced through the artifact's
  database when published as one. The page never changes the plan; it hands plan changes back to
  you as a request to paste. Backups are a file from "Your data" in the top bar.
