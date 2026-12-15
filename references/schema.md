# Roadmap JSON (schemaVersion 1)

`roadmap.schema.json` decides; this page explains it. `check` validates the schema, then what a
schema can't: every referenced id exists, no prerequisite cycles, one checkpoint per phase,
track-kind limits. Unknown or misspelled fields (`done_when`) are errors.

**R** = required. Ids: 1–40 of letters, digits, `-`, `_`, unique per kind. Text is plain (no HTML
or Markdown) and not empty.

```jsonc
{
  "$schema": "<skill>/references/roadmap.schema.json",   // optional, for editor checks
  "schemaVersion": 1,                          // R
  "title": "Japanese to JLPT N4",             // R, ≤ 80 chars
  "key": "jpN4",                               // progress storage key; default from title; never change later
  "logo": "JP",                                // 1–2 chars for the top bar; default first letter of title
  "language": "en",                            // BCP 47 tag of the content; default en
  "theme": {"preset": "precision", "mode": "dark"},
  "learner": {...}, "schedule": {...},         // schedule R
  "tracks": [...], "phases": [...], "topics": [...],   // R
  "goals": [...], "milestones": [...], "notes": {...}
}
```

Kept for older pages, not shown by the current one: `primaryGoal`, `labels`, `about`,
`schedule.paceRates`, `schedule.note`, `notes.schedule`, topic `usedBy`. Leave them out.

## learner

Optional, intake answers kept for later updates: `background` (shown in the header), `outcome`,
`hoursPerWeek`, `deadline`, `horizon`, `learningStyle`, `constraints`, `notes`.

## schedule (R)

Give `hoursPerDay` to generate a fresh week for inspection and delivery. For a custom week,
omit `hoursPerDay` and write `week` yourself. The authored file stays unchanged.

```jsonc
"schedule": {
  "hoursPerDay": {"tue": 1, "thu": 1, "sat": 3, "sun": 1.5},
  "week": {"sat": [{"lane": "main", "hours": 3, "label": "Long block", "prefer": "build"}]},
  "writeUp": {"hours": 0.5, "day": "sun", "title": "Write five sentences about your week", "note": "…"},
  "laneNames": {"practice": "Drills"},
  "when": {"tue": "19:30 at the desk", "sat": "10:00 at the library"},
  "startDate": "2027-01-04",
  "breaks": [{"from": "2027-07-01", "to": "2027-07-31", "label": "Summer trip"}]
}
```

- Days: `mon tue wed thu fri sat sun`. A session needs `lane`, `hours`, `label`.
- `lane`: `main` (first open main or foundation phase), `second` (another main track, else main),
  `fundamentals`, `practice`, `write` (the write-up; no topic).
- `prefer`: `learn`, `build` or `any`; the planner picks that kind first.
- Auto week: the write-up goes on `writeUp.day` (default the last study day); each day goes to one
  lane, about 45 % main, 20 % second (2+ main tracks), 20 % fundamentals, 15 % practice, largest
  days first. A main day of 3 h+ is a build block.
- `when`: time and place per study day (an if-then plan). Shown on Today, the rhythm and the review.
- `startDate`: months count from it; the page uses it until the person sets "Started on".
- `breaks` (need `startDate`): both ends included. The planner skips them; the page shows them on
  Today, counts them as rest and adds them to the forecast.
- A fundamentals or practice track needs a session in its lane, or its topics never get scheduled.

## tracks (R)

```jsonc
{"id": "core", "name": "Core Japanese", "kind": "main", "short": "Core", "description": "…"}
```

`kind`: `foundation` (0–1), `main` (1–4), `fundamentals` (0–1), `practice` (0–1); colours are fixed
per kind. `short` is the lane label (default `name`).

## phases (R)

```jsonc
{
  "id": "C1", "track": "core", "label": "Core 1", "title": "Kana and first sentences",  // R
  "summary": "What this phase gives you.",                                            // R
  "definitionOfDone": ["A question you can answer without notes?"],                   // R, 1–8
  "months": [1, 2],     // computed by check
  "advanced": false,    // after the core path; its topics default to tier advanced
  "goals": ["N4"]       // goals it serves; default all
}
```

## topics (R)

```jsonc
{
  "id": "hira", "phase": "C1", "kind": "learn", "title": "Hiragana",   // R
  "hours": 8,             // R, > 0; checkpoints 0 or omitted
  "tier": "core",         // core | advanced | optional; only core is planned and counted
  "what": "…", "why": "…",                    // R unless checkpoint
  "steps": ["Imperative step."],               // R unless checkpoint, 1–10
  "doneWhen": "An observable result.",         // R
  "prerequisites": ["topicId"],
  "outOfScope": "What not to do here.",
  "resources": [{"title": "…", "url": "https://…", "note": "Which part."}],  // 0–6; https only
  "goals": ["N4"],
  "recall": [{"q": "Read aloud: さくら", "a": "sakura"}]   // 0–6
}
```

- `kind`: `learn` and `study` (understand, theory), `build` (make or practise), `checkpoint` (0 h,
  one per phase).
- Progress counts hours; each step is worth `hours / steps`.
- `recall` feeds a spaced review queue (1, 3, 7, 21, 60 days after the topic is done). The live
  page doesn't show it yet.

## goals, milestones, notes

```jsonc
{"id": "N4", "title": "Pass JLPT N4", "why": "When to go for it.",   // R
 "subtitle": "December exam", "tag": "Primary", "meta": "Exam fee", "url": "https://…",
 "requirements": [{"label": "Grammar", "topics": ["g1", "g2"]}]}

{"label": "Book the exam", "afterPhases": ["C3", "V2"]}    // a line after the latest of these phases

"notes": {"goals": "Lead of the Goals view", "footer": "Page footer"}
```

`tag`: Bridge, Primary, Secondary, Stretch, Goal, Option or Longterm. Goals appear as a view only
when there are any.

## theme

Only when the person asks for a look.

```jsonc
"theme": {"preset": "playful", "mode": "light", "accent": "coral"}
```

`preset`: `precision`, `board`, `community`, `playful`. `mode`: `light`, `dark` (the page's switch
overrides it). Optional: `accent` (blue teal green amber coral ink), `radius` (sharp soft round),
`density` (compact comfortable spacious), `font` (inter nunito system mono), `depth` (flat press).
