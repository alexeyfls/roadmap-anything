---
name: roadmap-anything
description: Builds an interactive, self-paced learning roadmap for any topic (a language, a career switch, an instrument, an exam, a craft) from a short interview, delivered as one HTML page, a Claude artifact with synced progress, or an Astro project that updates with the UI kit. Tracks, phases, topics with steps and "done when" checks, a day-by-day plan with breaks, progress tracking and optional goals. Use when someone asks for a roadmap, study plan, learning path or curriculum, or asks to update, extend, rebalance, restyle or re-deliver a roadmap that this skill made.
---

# roadmap-anything

Turns a topic and a short interview into a roadmap page with four views: **Today** (due reviews, sessions, logging and checkpoints),
**Roadmap** (tracks as lanes of phases), **Plan** (weekly review, rhythm, timeline) and
**Goals**. Progress is saved in the browser.

## One file to author

During roadmap generation and updates, write **only `<folder>/roadmap.json`** using the file editor.
Never generate or run custom code, including inline scripts, shell pipelines, converters, templates,
HTML, CSS or JavaScript. Never edit the kit, schemas, build tools or generated files. Do not create
briefs, drafts or registries. Use only the existing commands below for processing. If a tool fails,
fix data errors in the JSON. Report tooling problems instead of writing a workaround.

Use Node 20+ and Python 3.9+. CLI commands below follow `node <skill>/scripts/roadmap.mjs`.
For an existing plan, follow `references/updates.md` instead of the workflow below: upgrade an
older folder with `migrate`, read only the lines you change (`inspect --lines`), and keep the key,
topic IDs and step order so saved progress stays valid.

## Workflow

1. **Understand the request.** Ask one short group of questions only for missing details about
   the outcome, starting point and available time. Respect stated constraints. Default to a
   standalone page. Use `references/intake.md` as needed. Proceed at any plan size unless the
   learner requests an outline or a real trade-off needs their decision.
2. **Write the curriculum.** Use `references/authoring.md` for content and `references/schema.md`
   for field details. Use the production schema directly. Include `schemaVersion: 1`, `title`,
   `schedule.hoursPerDay`, `tracks`, `phases` and a flat `topics` array. Set a stable `key`.
   Link by ID. Let the planner fill phase months and the weekly schedule unless the learner needs
   a custom week. For a custom week supply `schedule.week` alone. Never invent fields.
   Use `inspect <related-folder> --topic ID` for a specific example if useful. Avoid reading
   entire plans, HTML or kit files. Cite only URLs verified against the named resource. Keep
   a title alone when unsure.
3. **Run the requested delivery command.** Each validates and schedules the plan. Review the
   forecast, warnings and pending links in the report. Repeat runs report only what changed. Use ISO dates for a fixed deadline and
   start. If the plan runs late, agree on scope, hours or date before sharing it. Check pending
   destinations once, removing any unconfirmed URL. Fix errors and rebuild after changes.
   Never deliver a failed build. The source stays unchanged.

   | Request | Existing command and result |
   |---|---|
   | JSON only | `check <folder> --out <folder>/planned.json`, return `planned.json` |
   | Page | `page <folder>`, attach the generated `roadmap.html` |
   | Artifact | `page <folder>`, then publish the generated page as below |
   | Astro | `project <dir> <folder> --hosting <hosting>`, then run `npm install` and `npm run build` in the project |

Use `inspect <folder> --week` for session details. Use `--kit local` for Astro when the requested UI changes are unpublished.
Summarize the first week, duration and hours when relevant. If no start date is set, mention
“Started on”. Respect requests for JSON alone. Page labels stay English.

## Publishing an artifact

1. Publish `roadmap.html` as `index.html`, titled with the roadmap title.
2. Declare `db` with rules `[{"path": "", "read": "view", "write": "admin"}]` so progress syncs
   across devices.
3. Republish changes to the same slug; never a second artifact.

Without artifact tools, offer a page or an Astro project.
