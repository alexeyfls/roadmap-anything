---
name: roadmap-anything
description: Builds an interactive, self-paced learning roadmap for any topic (a language, a career switch, an instrument, an exam, a craft) as one HTML page built with our UI kit, with tracks, phases, topics with steps and "done when" checks, a day-by-day planner, progress tracking and optional goals. Use when someone asks for a roadmap, study plan, learning path or curriculum, or asks to update, extend or rebalance a roadmap that this skill made.
---

# roadmap-anything

Turns a topic plus a short interview into one interactive roadmap page with the views Today (sessions, streak, session wrap-up, reviews and checkpoints when
they are due), Roadmap (every track as a lane of phase cards), Plan (weekly review, week rhythm,
timeline, activity) and Goals, a topic drawer with steps, references and "Done when", and progress
that is saved in the browser (and synced when published as an artifact).

Every page is built from the same UI kit (`ui-kit/`), so all roadmaps look and work alike. You
only write **one JSON file** (the roadmap). The Python checker validates it and plans the months;
the kit renders it.

```
roadmap.json --build_roadmap.py --emit-json--> roadmap.json (months pinned)
             --ui-kit: npm run build:page-->     roadmap.html (self-contained, ~350 KB-1.2 MB)
```

## Files

| Path | What it is |
|---|---|
| `scripts/build_roadmap.py` | Validates the JSON and computes months and the weekly rhythm when they are missing (`--emit-json`). It does not render pages. Python 3.9+, standard library only. |
| `ui-kit/` | The page renderer: Astro widgets, `src/components/LiveRoadmap.astro` (the page), `src/pages/roadmap/` (the generic page) and `scripts/build-page.mjs` (JSON in, one HTML file out). Do not edit it per roadmap. |
| `references/intake.md` | The questions to ask, in order, with defaults. Read before asking anything. |
| `references/schema.md` | Every JSON field. Read before writing JSON. |
| `references/authoring.md` | How to write tracks, phases, topics, steps, hours and resources. Read before writing content. |
| `references/learning-science.md` | What research says about self-study, the study loop a page should run, and which UI kit widgets matter. Read before choosing widgets or changing how a widget behaves. |
| `examples/japanese-n4.json` | A complete roadmap in this format. The reference for structure, tone and depth: copy its style, not its topic. |

## Prerequisites

- A shell with `python3` (3.9 or newer).
- Node 20 or newer, and `npm install` run once in `ui-kit/` (it makes `ui-kit/node_modules`).
- To share the page as a live artifact: the claude-artifacts tools. Without them, hand over the HTML file.
- Web search is strongly preferred, to check that every resource exists and to find the right chapter or page.

## Workflow

1. **Interview** (`references/intake.md`). Ask the required questions in one or two short
   rounds. Never more than 4 questions at once. Use the defaults for anything they skip.
   If the request already answers a question, do not ask it.
2. **Outline first.** Reply with a short outline for approval: tracks (name, kind), phases per
   track with a one-line summary, rough hours per phase, total months at their weekly hours,
   and goals if any. Keep it under ~25 lines. Adjust until they agree. For a small plan
   (under ~60 hours) or when they said "just build it", skip the approval and go on.
3. **Write the JSON** (`references/schema.md`, `references/authoring.md`). Write it to a file
   in the working folder, e.g. `<slug>/roadmap.json`. For a big roadmap write it phase by phase
   (append topics per phase) so no single edit is huge.
4. **Check resources.** For each resource, confirm the URL resolves to the thing named, by web search
   or fetch. Replace or drop anything you cannot confirm. Never invent URLs.
5. **Check and plan.**
   ```bash
   python3 <skill>/scripts/build_roadmap.py <slug>/roadmap.json --emit-json <slug>/roadmap.json
   ```
   This validates the file and writes it back with `months` on every phase and `schedule.week`
   (the page's timeline and Today panel read them). Fix every `error:` (nothing is written then).
   Read the `warning:` lines and fix those that matter (missing steps, missing doneWhen, topics
   over 40 h). Read the printed summary: total months must match what they asked for; if not,
   cut or trim hours, move topics to `optional`/`advanced`, or say so. After any change to topics,
   hours or the schedule, remove the `months` and run this again.
6. **Build the page** with the kit:
   ```bash
   cd <skill>/ui-kit && npm run build:page -- <abs path>/<slug>/roadmap.json <abs path>/<slug>/roadmap.html
   ```
   There is no other renderer. Without Node, give them the JSON and say the page needs Node to build.
7. **Deliver.** Publish the HTML as an artifact (see *Publishing*) or attach the file. Keep the
   JSON next to it: it is the source for every later change. Tell them in two or three lines:
   the total hours and months, the first week's sessions, and that they should set
   "Started on" in the Today panel.

## Public API (what users can ask for)

| Ask | What you do |
|---|---|
| "Make a roadmap for X" | Full workflow above. |
| "Add a track / phase / topic about Y" | Edit the JSON, remove `months`, run steps 5 and 6, republish to the same artifact. |
| "I only have N hours now" / "change my days" | Change `schedule.hoursPerDay`, remove `schedule.week` and the `months` so they are recomputed, run steps 5 and 6. Progress is kept: it lives under the page's storage key, which must not change. |
| "Make it light / playful / another colour" | Set `theme` in the JSON (`references/schema.md`), run step 6. |
| "I'm behind" / a choice from the weekly review | Apply it to the JSON: *lighter week* lowers `schedule.hoursPerDay` for now; *move optional topics later* sets their `tier` to `optional`; *move the end date* removes `months` so they are recomputed. Never write it up as a failure; plans run late. |
| "I already know Z" | Mark the topics `tier: "optional"` (or tell them to use "I know this. Skip it." in the page). |
| "Make it shorter / deeper" | Move topics between `core`, `advanced`, `optional`; split or merge topics; rebuild. |
| "Export / show me the plan as data" | Give them the JSON (`--emit-json` adds the computed months and week). |
| "Move my roadmap from the older page design" | Run steps 5 and 6 on its JSON with the same `key`. When opened in the same browser, the new page takes over the ticks, start date and activity that the older page saved. |

Never change `key` (or the title, when `key` is not set) of a roadmap that is in use:
ticks, start date and activity are stored under it.

## Builder reference

```
python3 scripts/build_roadmap.py ROADMAP.json [--emit-json OUT.json] [--quiet]
cd ui-kit && npm run build:page -- ROADMAP.json OUT.html
```
- `build_roadmap.py` exit 0: valid (warnings may be printed to stderr); exit 1: errors, nothing written.
- Without `--emit-json` it only validates and prints the summary (`--check` is accepted and does the same).
- `--emit-json`: write the input back with the computed `months` per phase and `schedule.week`.
  It keeps every other field (`recall`, `theme`, `logo`...). It may be the input file itself.
- `build:page` runs `astro build` with the roadmap file and inlines the page, its styles, scripts
  and fonts into one HTML file. It fails with a message when `npm install` was not run.
- Months: if a phase has no `months`, the builder runs the same planner as the page
  (topic hours, lanes, prerequisites, weekly rhythm) and fills them in. Phase order in the
  JSON is the priority order inside a lane.

## Publishing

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
- UI text outside your content is English.
