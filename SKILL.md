---
name: roadmap-anything
description: Builds an interactive, self-paced learning roadmap for any topic (a language, a career switch, an instrument, an exam, a craft) from a short interview, delivered as one HTML page, a Claude artifact with synced progress, or an Astro project that updates with the UI kit. Tracks, phases, topics with steps and "done when" checks, a day-by-day plan with breaks, progress tracking and optional goals. Use when someone asks for a roadmap, study plan, learning path or curriculum, or asks to update, extend, rebalance, restyle or re-deliver a roadmap that this skill made.
---

# roadmap-anything

Turns a topic and a short interview into a roadmap page with four views: **Today** (next step per
session), **Roadmap** (tracks as lanes of phases), **Plan** (weekly review, rhythm, timeline) and
**Goals**. Progress is saved in the browser.

Use Node 20+ and Python 3.9+. Commands below follow `node <skill>/scripts/roadmap.mjs`.
Work in one folder per plan. Read only the references needed for the current step.
Never load a whole existing plan, built HTML or UI source for generation.

## Workflow

1. **Intake** using `references/intake.md`. Skip answered questions. Write `brief.json` with
   `schemaVersion: 1` and run `check <folder> --quiet` after each round.
2. **Outline** for approval in under 25 lines. Give tracks, phases with one-line results and hours,
   total months, goals, placement cuts and defaults. Skip for under 60 h or “just build it”.
3. **Author** using `references/draft.md` and `references/authoring.md`. Write `draft.json`.
   Use `inspect <related-folder>` to find reusable topics and `--topic ID` for details.
   Reuse only relevant content. Known material becomes optional, partial knowledge reduces hours.
   For large plans, add 3–5 phases per batch and run `compile <folder> --batch` after each.
4. **Verify** with `verify <folder>`. Open each pending URL once and confirm it matches all named
   titles. Record only checked entries with `verify <folder> --confirm HASH ...`. Remove URLs you
   cannot confirm, keeping useful titles. Never invent URLs. Repeat until no entries remain.
5. **Check** with `check <folder>` for the final summary. Fix errors and important warnings.
   For a missed deadline, agree on less scope, more hours or a later date and record it in
   `brief.changes`. Recheck changes. Never deliver a failing plan.
6. **Deliver** by `output.type`.
   - Page — `page <folder>`, attach `<folder>/roadmap.html`.
   - Artifact — build the page, then publish as below.
   - Astro — `project <output.astro.dir> <folder> --hosting <output.astro.hosting>`, then
     `npm install && npm run build` in the project.

Use `inspect <folder> --week` for the rhythm. Finish with 2–3 lines giving hours, months,
first-week sessions and, if no start date, how to set “Started on” at the top. Page labels stay English. Content follows the chosen language.

## Updates and contracts

Read `references/updates.md` for later requests. Change the brief first. Preserve `key` (or title
when no key) and ids for saved progress. When a draft exists, `check`, `page` and `project`
regenerate `roadmap.json` from it. Otherwise edit the existing roadmap directly.

The schemas in `references/` are binding. Look up specific fields in `schema.md` or the relevant
schema as needed. Use only supported fields. If a request needs a new field, explain the limit.
Never edit schemas, checkers or the kit to make a plan pass.

## Publishing an artifact

1. Publish `roadmap.html` as `index.html`, titled with the roadmap title.
2. Declare `db` with rules `[{"path": "", "read": "view", "write": "admin"}]` so progress syncs
   across devices.
3. Republish changes to the same slug; never a second artifact.

Without artifact tools, offer a page or an Astro project.
