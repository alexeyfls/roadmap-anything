---
name: roadmap-anything
description: Builds an interactive, self-paced learning roadmap for any topic (a language, a career switch, an instrument, an exam, a craft) from a short interview, delivered as one HTML page, a Claude artifact with synced progress, or an Astro project that updates with the UI kit. Tracks, phases, topics with steps and "done when" checks, a day-by-day plan with breaks, progress tracking and optional goals. Use when someone asks for a roadmap, study plan, learning path or curriculum, or asks to update, extend, rebalance, restyle or re-deliver a roadmap that this skill made.
---

# roadmap-anything

Turns a topic and a short interview into an interactive roadmap page: **Today** (the next step of
each session, reviews and checkpoints when due), **Roadmap** (every track as a lane of phases),
**Plan** (weekly review, week rhythm, timeline, activity) and **Goals**. Progress is saved in the browser.

A roadmap is one folder with two JSON files. One CLI checks it and delivers it:

```
<slug>/brief.json     what the person asked for       references/brief.schema.json
<slug>/roadmap.json   the plan                        references/roadmap.schema.json

node <skill>/scripts/roadmap.mjs check   <slug>                  check both, plan the months, write them back
node <skill>/scripts/roadmap.mjs page    <slug>                  check, then build <slug>/roadmap.html
node <skill>/scripts/roadmap.mjs project <dir> <slug> [<slug>…]  check, then create or update an Astro project
```

Needs `python3` 3.9+ and Node 20+. `page` installs the UI kit's packages the first time.

## The one hard rule

The two schemas are contracts, not guidelines. Before writing either file, read its schema (and
`references/schema.md` for the roadmap).

- Use only the fields the schema lists, with its exact names, types and values. Never invent a
  field (`notes` on a topic, `difficulty`, `links`). If something has no field, put it in a text
  field that exists (`what`, `why`, `outOfScope`, `learner.notes`), or tell the person the page
  cannot show it.
- The roadmap must agree with the brief: days and hours, `when`, start date, breaks, language,
  theme, the tracks asked for.
- Run `check` after every change, however small, and fix every `error:` until it passes. A
  roadmap that fails is not done: never deliver it. Never work around the check by editing the
  schemas, the checkers or the kit.
- If a request truly needs a new field, stop and say so. That is a change to the skill (schema,
  both checkers, `ui-kit/src/lib/roadmap.ts`, `npm run check` in `ui-kit/`), not to a roadmap.

## Workflow

1. **Intake** (`references/intake.md`). Four short rounds (goal, time, shape, output), at most
   four questions each, with defaults. Skip what the request already answers. Write
   `<slug>/brief.json` as you go (`"schemaVersion": 1`) and run `check <slug>` after each round.
2. **Outline.** Under ~25 lines for approval: tracks, phases with a one-line summary and rough
   hours, total months at their hours, goals, what the placement check removed, and the defaults
   you used. Skip approval for a small plan (under ~60 h) or "just build it".
3. **Write** `<slug>/roadmap.json` (`"schemaVersion": 1`), with content as in
   `references/authoring.md`, in the style of `examples/japanese-n4/`. Copy from the brief:
   `schedule.hoursPerDay` ← `time.days`; `schedule.when`, `startDate`, `breaks` ← `time`;
   `language`; `theme` ← `output.theme`; `learner` ← `goal` and `start`. Placement: `known`
   areas become `tier: "optional"`, `partial` ones get fewer hours. Leave out `months` and
   `schedule.week`: `check` plans them. For a big roadmap, write one phase at a time and check after each.
4. **Verify resources.** Confirm each URL is the thing named (web search or fetch). Replace or
   drop what you cannot confirm. Never invent URLs.
5. **Check.** `node <skill>/scripts/roadmap.mjs check <slug>`. Errors name the exact place, e.g.
   `schema: $.topics[12](raft): missing required field 'doneWhen'`. Fix the `warning:` lines that
   matter. Read the summary: if the core path ends after the deadline (a warning says so), cut
   scope, add hours or move the date with their agreement, and record it in the brief's `changes`.
6. **Deliver** by `output.type`:
   - **page**: `page <slug>`, then attach `<slug>/roadmap.html`.
   - **artifact**: `page <slug>`, then publish it (see *Publishing an artifact*).
   - **astro**: `project <output.astro.dir> <slug> --hosting <output.astro.hosting>`, then run
     `npm install && npm run build` in the project to prove it builds.

   Then tell them in two or three lines: total hours and months, the first week's sessions and,
   for a page or artifact without a start date, to set "Started on" at the top.

## Requests after the first build

Every change goes to the brief first (the field, plus `{"on": "<today>", "change": "<what and why>"}`
in `changes`), then to the roadmap, then `check`, then deliver the same way as before. `check` plans
the months again each time; `--keep-months` keeps the ones already set.

| They ask | You change |
|---|---|
| "Add a track / phase / topic", "shorter", "deeper" | Topics and phases; move topics between tiers (`core`, `advanced`, `optional`), split or merge. |
| "I already know X" | Offer the placement check for it; set `start.placement`; mark those topics `tier: "optional"` (or point to "I know this. Skip it." on the page). |
| "Only N hours now", "other days", "new times" | `time.days`, `hoursPerWeek`, `when` in the brief; `schedule.hoursPerDay`, `when` in the roadmap. |
| "I'm away from … to …", "I start later" | `time.breaks` or `time.startDate`, and the same in `schedule`. |
| "I'm behind", a choice from the weekly review | *Lighter week*: fewer hours. *Move optional topics later*: `tier: "optional"`. *Move the end date*: `deadline`. Never frame it as failure: plans run late. |
| "Make it light / playful / another colour" | `output.theme` and `theme`. |
| "Write it in another language" | `language` in both; translate titles, steps and notes; keep ids and `key`. Resources may stay in their language (`shape.resourceLanguage`). |
| "Give it to me as a page / artifact / Astro project" | `output.type` (and `output.astro`). An artifact keeps its slug; a project keeps its folder. |
| "Add this roadmap to my Astro project" | `project <dir> <slug>`: it joins the others, and the start page becomes an index. |
| "Update my project to the newest design" | `project <dir>` with no folders sets the kit to this skill's version; or, in the project, `npm update roadmap-ui-kit` (same 0.x minor) or `npm install roadmap-ui-kit@latest`. Then `npm run build`. |
| "Show me the plan as data" | Give them `brief.json` and `roadmap.json`. |
| "Move my roadmap from the older page design" | Write a brief for it and deliver with the same `key`: in the same browser, the new page takes over ticks, start date and activity. |

Never change `key` (or the title, when there is no `key`) of a roadmap in use: progress is stored under it.

## Publishing an artifact

1. Publish `roadmap.html` with the artifact tools (publish_files as `index.html`), titled with the roadmap title.
2. Declare the `db` capability so progress syncs across their devices: `declare_capabilities` with
   `db` and rules `[{"path": "", "read": "view", "write": "admin"}]`. Without it, progress stays in one browser.
3. Republish changes to the same slug. Never make a second artifact for the same roadmap.

Without the artifact tools, offer a page or an Astro project instead.

## Files

| Path | What it is |
|---|---|
| `scripts/roadmap.mjs` | The CLI: `check`, `page`, `project`. Run it with no arguments for usage. |
| `references/brief.schema.json`, `references/roadmap.schema.json` | The contracts. |
| `references/intake.md` | The interview, question by question, each mapped to a brief field. |
| `references/schema.md` | The roadmap schema explained field by field, with examples. |
| `references/authoring.md` | How to write tracks, phases, topics, steps, hours and resources. |
| `references/learning-science.md` | The research behind the widgets. Read it before changing how a widget behaves. |
| `examples/japanese-n4/` | A complete brief and roadmap: copy its style and depth, not its topic. |
| `ui-kit/` | The renderer and the `roadmap-ui-kit` package (`ui-kit/README.md`). Never edit it for one roadmap. |
| `scripts/build_roadmap.py`, `scripts/schema_check.py`, `scripts/project.mjs` | What the CLI runs: checker and planner, schema validator, project writer. |

## What the page can show

- Tracks: at most 1 `foundation`, 1–4 `main`, 1 `fundamentals`, 1 `practice`. Colours and planner lanes are fixed per kind.
- At most one checkpoint per phase. Topic kinds: learn, study, build, checkpoint.
- Plans are counted in months of 30.44 days; the planner works day by day.
- The page's own labels are English; `language` sets the content language.
- Progress lives in the browser (page, Astro project) or the artifact's database (artifact).
