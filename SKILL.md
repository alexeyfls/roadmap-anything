---
name: roadmap-anything
description: Create, adjust or export self-paced learning roadmaps, study plans and curricula as HTML, JSON, Claude artifacts or Astro sites.
---

Edit only `<folder>/roadmap.json`. CLI `node <skill>/scripts/roadmap.mjs`. No custom code, drafts or generated file edits. Fix data errors in source. Report tool failures.

- Outline only → give outcomes, sequence and hours in chat.
- Existing plan → skip intake. See [updates](references/updates.md) for edits or forecasts. For re-exports go to delivery.
- New plan → check tool availability. Checks need Python 3.9+ and Node 20+. Builds need Node 22.23.4+ and npm 9.6.5+.

## Create

1. Ask once for missing outcome, level and availability. For “just build it” default to beginner, Tue 1h, Thu 1h, Sat 3h, Sun 1h. Check capacity and constraints first. Use [intake](references/intake.md) for placement or trade-offs.
2. Follow [basic.json](references/basic.json) for short plans or [authoring](references/authoring.md) for larger ones. Look up [fields](references/schema.md) as needed. Use the learner’s language, session-sized steps, recall and measurable checks. UI labels stay English.
3. Set a stable key and unique IDs. Write one track, phase or topic per line. Omit months. Use `schedule.hoursPerDay` for automatic planning or `schedule.week` alone for custom sessions. Split days to cover required lanes. Use YYYY-MM-DD for start and deadline.

## Deliver

Choose one command per revision.

- HTML (default) → `page <folder>`. Attach roadmap.html.
- JSON only → `check <folder> --out <folder>/planned.json`. Return only planned.json.
- [Astro or artifact](references/workflow.md) → follow linked instructions.

Resolve scheduling and progress risks before sharing. Agree on changes to scope, hours or dates. Check pending links once. Run `verify <folder> --confirm HASH ...` for valid links. Drop unverified URLs but keep titles. Rebuild after edits. Never share failed output.

For new plans give the first task, first week’s pace and duration. Mention “Started on” if undated. For updates summarize changes only.
