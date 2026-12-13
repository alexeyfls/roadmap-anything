# roadmap-anything

A Claude skill that builds a personal learning roadmap for any topic: a Today view with the next step of each session, every track as a lane of phases, a topic drawer with steps and resources, a day-by-day plan from the person's own hours and breaks, goals with readiness, checkpoints, and saved progress. It can deliver the roadmap as one HTML page, as a Claude artifact with synced progress, or as an Astro project that depends on the UI kit as a package.

## How it works

1. Claude asks four short rounds of questions (`references/intake.md`): goal, time, shape, output. The answers go into `brief.json`, which must match `references/brief.schema.json`.
2. Claude drafts an outline (tracks and phases) and gets a yes.
3. Claude writes `roadmap.json`, which must match `references/roadmap.schema.json` (explained in `references/schema.md`; content rules in `references/authoring.md`).
4. `scripts/build_roadmap.py --brief` checks both files and that they agree, then plans the months from the start date, skipping breaks (`--emit-json`).
5. Claude delivers it as the brief asks: a page (`npm run build:page` in `ui-kit/`), an artifact (that page, published), or an Astro project (`scripts/create_project.mjs`).

Every output uses the same UI kit, so every roadmap looks and works alike. `SKILL.md` lists everything a person can ask for later (rebalance time, add a break, change the theme or language, move to an Astro project, update the kit).

## Layout

| Path | What it is |
|---|---|
| `SKILL.md` | The skill: the hard rule, workflow, public API, publishing steps |
| `references/brief.schema.json` | The strict JSON Schema for the intake answers |
| `references/roadmap.schema.json` | The strict JSON Schema for a roadmap: the contract every roadmap must match |
| `references/` | Also: intake questions, the schema explained, writing guide, learning science |
| `scripts/schema_check.py` | Checks a file against either schema (Python 3, no dependencies) |
| `scripts/build_roadmap.py` | Checker (schema, cross-references, brief agreement) and month planner |
| `scripts/create_project.mjs` | Creates or updates an Astro project for one or more roadmaps, with the kit as a dependency and hosting files |
| `examples/japanese-n4/` | A complete example: `brief.json` and the `roadmap.json` made from it |
| `ui-kit/` | The UI kit: 23 themeable widgets, 4 presets, the roadmap page (`src/components/LiveRoadmap.astro`). Also the `roadmap-ui-kit` package: an Astro integration (`integration/`, `routes/`) and the `roadmap-kit check` CLI (`bin/`). See `ui-kit/README.md` |
| `build/`, `roadmaps/` | Built pages and personal roadmaps (not in git) |

## Commands

```
python3 scripts/schema_check.py my/brief.json --schema brief                       # check a brief
python3 scripts/build_roadmap.py my/roadmap.json --brief my/brief.json \
        --emit-json my/roadmap.json                                                 # check both, plan months
cd ui-kit && npm install                                                            # once
npm run check                                                                       # types, types vs schema, python vs js checker
npm run build:page -- $PWD/../my/roadmap.json $PWD/../my/roadmap.html               # one page
node scripts/create_project.mjs ~/my-site --roadmap $PWD/my --hosting github-pages # an Astro project
```

## Install

Zip the folder without `ui-kit/node_modules` and add it as a skill in Claude, or copy the folder into `~/.claude/skills/` for Claude Code. Run `npm install` in `ui-kit/` once before the first build.
