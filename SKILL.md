---
name: roadmap-anything
description: Builds an interactive, self-paced learning roadmap for any topic (a language, a career switch, an instrument, an exam, a craft) from a short interview, delivered as one HTML page, a Claude artifact with synced progress, or an Astro project that updates with the UI kit. Tracks, phases, topics with steps and "done when" checks, a day-by-day planner with breaks, progress tracking and optional goals. Use when someone asks for a roadmap, study plan, learning path or curriculum, or asks to update, extend, rebalance, restyle or re-deliver a roadmap that this skill made.
---

# roadmap-anything

Turns a topic plus a short interview into an interactive roadmap with the views Today (sessions,
streak, session wrap-up, reviews and checkpoints when they are due), Roadmap (every track as a lane
of phase cards), Plan (weekly review, week rhythm, timeline, activity) and Goals, a topic drawer
with steps, references and "Done when", and progress saved in the browser.

Every roadmap is two JSON files and one renderer:

```
intake ──> brief.json ──> roadmap.json ──build_roadmap.py──> checked, months planned
            (what they     (the plan)                          │
             asked for)                                        ├─ page:     one HTML file      (ui-kit: npm run build:page)
                                                               ├─ artifact: that file, published with synced progress
                                                               └─ astro:    a project that depends on the ui-kit package
```

All three outputs use the same UI kit (`ui-kit/`), so every roadmap looks and works alike.

## Hard rule: the brief and the roadmap match their schemas

`references/brief.schema.json` and `references/roadmap.schema.json` are the contracts. They are
not guidelines.

- Before you write either file, read its schema, and `references/schema.md` for the roadmap.
- Write only the fields the schema lists, with exactly its names, types and allowed values.
  Never add a field of your own (no `notes` on a topic, no `difficulty`, no `links`), and never
  rename one. If something the person wants has no field, put it in an existing text field
  (`what`, `why`, `outOfScope`, `learner.notes`) or tell them the page cannot show it.
- Fill every field the schema marks required. For every topic that is not a checkpoint that is
  `kind`, `hours`, `what`, `why`, `steps` and `doneWhen`; for every phase `definitionOfDone`.
- The roadmap must agree with the brief: same days and hours, `when`, start date, breaks,
  language and theme; the tracks the brief asked for. `build_roadmap.py --brief` checks this.
- Run the check after every change, including small edits, and fix every `error:` until it exits 0.
  A roadmap that fails is not finished: never publish it, never hand it over, never call it done.
  Do not work around the check (no other renderer, no edits to the schemas, the checkers or the
  kit to make a roadmap pass).
- If a request truly needs a new field, stop and say so. Changing a schema is a change to the
  skill (schema, both checkers, `ui-kit/src/lib/roadmap.ts`, `npm run check` in `ui-kit/`), not to a roadmap.

## Files

| Path | What it is |
|---|---|
| `references/brief.schema.json` | **Contract 1.** The brief: goal, start, deadline, time (days, when, start date, breaks), shape, language, output. |
| `references/roadmap.schema.json` | **Contract 2.** The roadmap: every allowed field, its type and values. |
| `references/intake.md` | The four rounds of questions, each mapped to a brief field. Read before asking anything. |
| `references/schema.md` | The roadmap schema explained, field by field, with examples. |
| `references/authoring.md` | How to write tracks, phases, topics, steps, hours and resources. |
| `references/learning-science.md` | What research says about self-study, and which widgets matter. Read before changing how a widget behaves. |
| `scripts/schema_check.py` | Checks a file against a schema: `python3 scripts/schema_check.py brief.json --schema brief`. |
| `scripts/build_roadmap.py` | Checks a roadmap (schema, then references between ids), with `--brief` also the brief and that both agree; plans the months, skipping breaks (`--emit-json`). Python 3.9+, standard library only. |
| `scripts/create_project.mjs` | Creates or updates an Astro project for one or more roadmaps. |
| `ui-kit/` | The renderer, and the `roadmap-ui-kit` package that projects depend on (`ui-kit/README.md`). Do not edit it per roadmap. |
| `examples/japanese-n4/` | A complete example: `brief.json` and the `roadmap.json` made from it. The reference for structure, tone and depth: copy its style, not its topic. |

## Prerequisites

- `python3` 3.9 or newer.
- Node 20 or newer, and `npm install` run once in `ui-kit/`.
- For an artifact: the claude-artifacts tools. Without them, offer a page or an Astro project.
- Web search is strongly preferred, to check that every resource exists and to find the right chapter or page.

## Workflow

Work in a folder per roadmap in the working folder: `<slug>/brief.json` and `<slug>/roadmap.json`.

1. **Intake** (`references/intake.md`). Four short rounds: goal, time, shape, output; at most 4
   questions per round, with defaults; skip what the request already answers. Write the answers
   to `<slug>/brief.json` as you go, starting with
   `"$schema": "<absolute path of the skill>/references/brief.schema.json"` and `"schemaVersion": 1`,
   and check it after each round:
   `python3 <skill>/scripts/schema_check.py <slug>/brief.json --schema brief`.
2. **Outline first.** A short outline for approval: tracks (name, kind), phases per track with a
   one-line summary, rough hours per phase, total months at their hours (after breaks), goals,
   what the placement check removed, and any defaults you used. Under ~25 lines. Adjust until they
   agree. For a small plan (under ~60 hours) or "just build it", skip the approval.
3. **Write the roadmap** to the schema (see *Hard rule*; `references/authoring.md` for the content),
   starting with `"$schema": "<skill>/references/roadmap.schema.json"` and `"schemaVersion": 1`.
   Copy from the brief: `schedule.hoursPerDay` from `time.days`, `schedule.when`, `startDate` and
   `breaks` from `time`, `language`, `theme` from `output.theme`, `learner` from `goal` and `start`.
   Placement: `known` areas become `tier: "optional"`, `partial` ones get fewer hours.
   For a big roadmap write it phase by phase and run the check after each phase.
4. **Check resources.** For each resource, confirm the URL resolves to the thing named, by web search
   or fetch. Replace or drop anything you cannot confirm. Never invent URLs.
5. **Check and plan.**
   ```bash
   python3 <skill>/scripts/build_roadmap.py <slug>/roadmap.json --brief <slug>/brief.json --emit-json <slug>/roadmap.json
   ```
   This checks the roadmap and the brief and that they agree, then writes the roadmap back with
   `months` on every phase and `schedule.week`. Fix every `error:` (nothing is written then); each
   names the exact place, e.g. `schema: $.topics[12](raft): missing required field 'doneWhen'`.
   Read the `warning:` lines and fix those that matter. Read the summary: the months must fit the
   deadline (there is a warning when the core path ends after it); if not, cut scope, add hours or
   move the date, with their agreement, and write the choice to the brief's `changes`. After any
   change to topics, hours or the schedule, remove the `months` and run this again.
6. **Deliver** by `output.type`:
   - **page**: `cd <skill>/ui-kit && npm run build:page -- <abs>/<slug>/roadmap.json <abs>/<slug>/roadmap.html`
     (it runs the check of step 5 again, with the brief next to the roadmap). Attach the HTML file.
   - **artifact**: build the page as above, then publish it (see *Publishing*).
   - **astro**: `node <skill>/scripts/create_project.mjs <abs>/<output.astro.dir or slug-site> --roadmap <abs>/<slug> --hosting <output.astro.hosting>`
     (add `--roadmap` per roadmap for several). It checks and plans every roadmap again, then writes
     the project. Run `npm install` and `npm run build` in it to prove it builds, then tell them how
     to run it (`npm run dev`) and host it (the project README says how).
   Then tell them in two or three lines: total hours and months, the first week's sessions, and,
   for a page or artifact, to set "Started on" if the brief had no start date.

## Public API (what users can ask for)

Every request below changes the brief first (the field, and an entry in `changes`), then the
roadmap, then ends with step 5 passing and the output delivered again the same way as before.

| Ask | What you do |
|---|---|
| "Make a roadmap for X" | Full workflow. |
| "Add a track / phase / topic about Y", "make it shorter / deeper" | Edit the roadmap (move topics between `core`, `advanced`, `optional`; split or merge). Remove `months`, run step 5, deliver. |
| "I already know Z" | Offer the placement check for that area; set `start.placement`; mark the topics `tier: "optional"` (or tell them to use "I know this. Skip it." in the page). |
| "I only have N hours now", "change my days", "new times" | Change `time.days`/`hoursPerWeek`/`when` in the brief and the same in `schedule` (remove `schedule.week` and `months`), run step 5. Progress is kept: it lives under the page's storage key, which must not change. |
| "I'm away from … to …", "I'm starting later" | Add to `time.breaks` / change `time.startDate`, the same in `schedule`, remove `months`, run step 5. The page shows the break and the plan moves. |
| "I'm behind" / a choice from the weekly review | *Lighter week*: lower hours for now; *move optional topics later*: `tier: "optional"`; *move the end date*: change `deadline`, remove `months`. Never write it up as a failure; plans run late. |
| "Make it light / playful / another colour" | `output.theme` in the brief, `theme` in the roadmap, deliver again. |
| "Write it in another language" | `language` in both; translate the content (titles, steps, notes); keep ids and `key`. Resources may stay in their language (`shape.resourceLanguage`). |
| "Give it to me as a page / artifact / Astro project" | Change `output.type` (and `output.astro`), deliver that way. An artifact keeps its slug; a project keeps its folder. |
| "Add this roadmap to my Astro project" | `create_project.mjs <project> --roadmap <slug>`: adds it next to the others; the start page becomes an index. |
| "Update my project to the newest design / get the new widgets" | In the project: `npm update roadmap-ui-kit` (same 0.x minor), or `npm install roadmap-ui-kit@latest` for a new minor or major; then `npm run build`, which checks every roadmap against the new schemas. Or run `create_project.mjs <project>` with no `--roadmap` to set the dependency to this skill's kit version. |
| "Export / show me the plan as data" | Give them `brief.json` and `roadmap.json`. |
| "Move my roadmap from the older page design" | Write a brief for it, run steps 5 and 6 with the same `key`. In the same browser, the new page takes over the ticks, start date and activity of the older page. |

Never change `key` (or the title, when `key` is not set) of a roadmap that is in use:
ticks, start date and activity are stored under it.

## Checker reference

```
python3 scripts/schema_check.py FILE.json [--schema roadmap|brief]
python3 scripts/build_roadmap.py ROADMAP.json [--brief BRIEF.json] [--emit-json OUT.json] [--quiet]
cd ui-kit && npm run build:page -- ROADMAP.json OUT.html
node scripts/create_project.mjs PROJECT [--roadmap FOLDER ...] [--hosting github-pages|netlify|vercel|none] [--kit SPEC|local]
```
- `create_project.mjs` makes the project depend on `roadmap-ui-kit` from npm, at `^` the version in
  `ui-kit/package.json`. `--kit local` packs this skill's kit into the project's `vendor/` instead
  (for kit changes not published yet); running it again without `--kit` moves the project back to npm.
- `build_roadmap.py` exit 0: valid (warnings may be printed to stderr); exit 1: errors, nothing written.
  Schema errors come first and stop the other checks.
- `--emit-json`: write the roadmap back with the computed `months` per phase and `schedule.week`.
  It keeps every other field. It may be the input file itself.
- Months: if a phase has no `months`, the planner fills them in from topic hours, lanes,
  prerequisites and the weekly rhythm, from `startDate` and skipping `breaks`. Phase order in the
  JSON is the priority order inside a lane.
- `build:page` and `create_project.mjs` run `build_roadmap.py` themselves (with the brief when it sits
  next to the roadmap) and stop on any error.
- An Astro project checks its roadmaps again on every `npm run build` (`roadmap-kit check`, the same
  rules in JavaScript; `ui-kit/scripts/test-checkers.mjs` keeps the two checkers in step).

## Publishing (artifact)

1. Publish `roadmap.html` with the artifact tools (publish_files with `index.html`), title = roadmap title.
2. Declare the `db` capability so progress syncs across the owner's devices:
   `declare_capabilities` with `db` and rules `[{"path": "", "read": "view", "write": "admin"}]`.
   Without it the page still works; progress stays in that browser.
3. On later changes, republish to the same slug. Never make a second page for the same roadmap.

## Limits of the page

- Tracks: 1 optional `foundation`, 1–4 `main`, 0–1 `fundamentals`, 0–1 `practice`
  (colors and planner lanes are fixed per kind).
- One checkpoint per phase. Topic kinds: learn, build, study, checkpoint.
- The schedule unit is the month (30.44 days); the planner plans day by day.
- The header's plan length counts to the end of the last phase, advanced phases included.
- The page's own labels are English; `language` sets the content language (and the page's `lang`).
- Progress lives in the browser (page, Astro project) or in the artifact's database (artifact).
