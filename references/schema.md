# roadmap.json v1

See [example](basic.json) or [full schema](roadmap.schema.json). Use nonempty plain text. IDs are unique per kind, 1–40 ASCII letters, digits, underscores or hyphens. No hyphens in the progress key. Unknown fields and cyclic prerequisites fail validation.

Require `schemaVersion` 1, `title` (≤80 characters), `schedule` and nonempty arrays `tracks`, `phases`, `topics`. Set a stable `key` (defaults to title-derived). Optional `logo` (1–2 characters), `language` (BCP 47, default en), theme and fields below.

`learner` accepts background, outcome, hoursPerWeek, deadline, horizon, learningStyle, constraints and notes.

## Schedule

Map days (mon–sun) to hours in `hoursPerDay` for automatic planning. Each day gets one study lane. For custom splits supply `week` instead, mapping days to session arrays.

- Sessions require lane, hours and label. Optional prefer values are learn, build or any.
- main covers foundation and main tracks. second favors another main track. Give fundamentals and practice their own sessions. write reserves time outside topic work.
- Optional `writeUp` requires title and accepts hours, day (default last study day) and note. `laneNames` maps lanes to labels. `when` maps days to time and place.
- `startDate` anchors months until “Started on” overrides it. Required for `breaks`, an array of inclusive from/to dates with optional label. Use YYYY-MM-DD.
- Check sessions with `inspect <folder> --week`.

## Curriculum

- Track requires id, name and kind. Use 1–4 main tracks and at most one each of foundation, fundamentals and practice. Optional short and description.
- Phase requires id, track ID (`track`), label, title, summary and definitionOfDone (1–8 questions). Optional advanced flag and goals (IDs, default all). Planner computes months.
- Topic requires id, phase ID (`phase`), kind, title and doneWhen. For learn, study and build add positive hours, what, why and steps (1–10). Allow one checkpoint per phase, hours zero or omitted.
- Only tier core counts toward the schedule. Use optional for known material and advanced for extra depth. Default core unless phase is advanced.
- Optional topic fields include prerequisites (topic IDs), goals (IDs), outOfScope, resources (≤6 with title, optional HTTPS url and note) and recall (≤6 q/a pairs). Steps split hours evenly. Progress depends on step and card positions.

## Goals and notes

- `goals` entries require id, title and why. Optional subtitle, meta, url, requirements (array of objects with label and a topics array of IDs), tag (Bridge, Primary, Secondary, Stretch, Goal, Option or Longterm).
- `milestones` entries require label and afterPhases (IDs). Each follows the last listed phase to finish.
- `notes` accepts goals (intro) and footer.

## Theme

- preset — precision, board, community, playful
- mode — light, dark
- accent — blue, teal, green, amber, coral, ink
- radius — sharp, soft, round
- density — compact, comfortable, spacious
- font — inter, nunito, system, mono
- depth — flat, press
