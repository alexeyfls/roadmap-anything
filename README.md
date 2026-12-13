# roadmap-anything

A Claude skill that builds a personal learning roadmap for any topic as one interactive page: a Today view with the next step of each session, every track as a lane of phases, a topic drawer with steps and resources, a weekly plan from the person's own hours, goals with readiness, checkpoints, and saved progress.

## How it works

1. Claude asks the intake questions in `references/intake.md` (outcome, starting point, hours per week and days, deadline, then a few optional ones).
2. Claude drafts an outline (tracks and phases) and gets a yes.
3. Claude writes one roadmap JSON file following `references/schema.md` and `references/authoring.md`.
4. `scripts/build_roadmap.py` checks it and pins the months (`--emit-json`); `ui-kit` (`npm run build:page`) renders it as a single self-contained HTML page. Every roadmap uses the same page.
5. Claude publishes the page as a private artifact with a small database for progress.

## Layout

| Path | What it is |
|---|---|
| `SKILL.md` | The skill: workflow, public API, publishing steps |
| `references/` | Intake questions, JSON schema, writing guide |
| `scripts/build_roadmap.py` | Validator and month planner (Python 3, no dependencies) |
| `examples/` | Japanese N4: a complete example roadmap JSON |
| `ui-kit/` | Astro styleguide: 23 themeable roadmap widgets, each tagged core, support or situational, 4 presets, `registry.json`. Renders every roadmap page (`src/components/LiveRoadmap.astro`, `npm run build:page`). See `ui-kit/README.md` |
| `build/`, `roadmaps/` | Built pages and personal roadmaps (not in git) |
| `references/learning-science.md` | The research behind the content rules and the widgets: recall, spacing, if-then plans, progress records, forgiving streaks |

## Commands

```
python3 scripts/build_roadmap.py my/roadmap.json --emit-json my/roadmap.json   # check, pin months
cd ui-kit && npm install                                                       # once
npm run build:page -- $PWD/../my/roadmap.json $PWD/../my/roadmap.html           # the page
```

## Install

Zip the folder without `ui-kit/node_modules` and add it as a skill in Claude, or copy the folder into `~/.claude/skills/` for Claude Code. Run `npm install` in `ui-kit/` once before the first build.
