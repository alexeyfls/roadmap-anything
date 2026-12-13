# Roadmap JSON schema (schemaVersion 1)

One JSON object. Required fields are marked **R**. Ids: 1–40 characters of letters, digits,
`-`, `_`; unique within their kind. Plain text only in every string (no HTML, no Markdown).

```jsonc
{
  "schemaVersion": 1,
  "title": "Japanese to JLPT N4",          // R. Page title and heading.
  "key": "jpN4",                            // Storage key for progress. Default: from title. Never change it later.
  "logo": "JP",                             // Optional. 1-2 characters for the page bar. Default: first letter of the title.
  "theme": {"preset": "precision", "mode": "dark"},  // Optional. The page look; see "theme" below. Default: precision, dark.
  "learner": { ... },                       // Free-form notes from the intake (background, deadline...). Not shown. Keep for updates.
  "schedule": { ... },                      // R. See below.
  "labels": { ... },                        // Optional wording overrides. See below.
  "tracks": [ ... ],                        // R.
  "phases": [ ... ],                        // R. Order = priority inside a lane.
  "topics": [ ... ],                        // R.
  "goals": [ ... ],                         // Optional. Shown as the Goals tab and the Focus selector.
  "primaryGoal": "N4",                      // Optional goal id used in the Schedule pace cards. Default: first goal.
  "milestones": [ ... ],                    // Optional red lines in the Schedule view.
  "about": { ... },                         // Optional "About this plan" panel.
  "notes": { ... }                          // Optional text for the Goals tab, Schedule tab and footer.
}
```

## schedule (R)

Give `hoursPerDay` and let the builder make the week, or give `week` yourself.

```jsonc
"schedule": {
  "hoursPerDay": {"tue": 1, "thu": 1, "sat": 3, "sun": 1.5},
  "week": {                                     // optional; overrides hoursPerDay
    "mon": [{"lane": "practice", "hours": 1, "label": "Drills", "prefer": "any", "text": "Kana and vocabulary drills"}],
    "sat": [{"lane": "main", "hours": 3, "label": "Long block", "prefer": "build"}],
    "sun": [{"lane": "second", "hours": 1, "label": "Second track"}, {"lane": "write", "hours": 0.5, "label": "Write-up"}]
  },
  "writeUp": {"hours": 0.5, "day": "sun", "title": "Write five sentences about your week in Japanese", "note": "Use the grammar of this week."},
  "laneNames": {"practice": "Drills"},          // rename lanes on the rhythm card
  "note": "Text under the weekly rhythm card.",
  "paceRates": [4, 6, 8],                       // the three h/week cards on the Schedule tab. Default: 75 %, 100 %, 125 %.
  "when": {"tue": "After dinner, 19:30, at the desk", "sat": "10:00 at the library"}   // optional; see below
}
```

- Days: `mon tue wed thu fri sat sun`.
- `lane`: `main` (first open main/foundation phase), `second` (an open phase of another
  main track, else main), `fundamentals` (the fundamentals track), `practice` (the practice
  track), `write` (the weekly write-up; no topic hours).
- `prefer`: `learn`, `build` or `any`. The planner picks a topic of that kind first.
- `hoursPerDay` auto-week: write-up is taken from `writeUp.day` (default the last study day);
  then each day goes whole to one lane, about 45 % main, 20 % second (if 2+ main tracks),
  20 % fundamentals, 15 % practice, largest days first. A main day of 3 h or more is a build block.
- `when` (optional, UI kit): the time and place of each study day, from intake question 10. It is an
  if-then plan ("When it is Saturday 10:00 at the library, I open the workbook"), which makes sessions
  much more likely to happen (references/learning-science.md, principle 4). Shown on Today, the week
  rhythm and the weekly review.
- A fundamentals or practice track needs at least one session in that lane, or its topics are
  never scheduled (the builder warns).

## tracks (R)

```jsonc
{"id": "core", "name": "Core Japanese", "kind": "main", "short": "Core", "description": "Fork caption on the map."}
```
- `kind`: `foundation` (0–1; shown at the top of every main-track map, black), `main` (1–4;
  each gets a tab; teal, blue, amber, pink in order), `fundamentals` (0–1, purple), `practice` (0–1, coral).
- `short`: tab label (default `name`). `description`: the caption between the foundation and the track on its map.

## phases (R)

```jsonc
{
  "id": "C1", "track": "core", "label": "Core 1", "title": "Kana and first sentences",   // R
  "summary": "One or two sentences: what this phase gives you.",                         // R
  "months": [1, 2],          // optional; computed when missing
  "advanced": false,         // true = after the core path; its topics default to tier advanced
  "goals": ["N4"],           // goal ids this phase serves; default all goals
  "definitionOfDone": ["Question you can answer without notes?", "..."]   // 3-6 questions
}
```

## topics (R)

```jsonc
{
  "id": "hira", "phase": "C1", "kind": "learn", "title": "Hiragana",          // R (kind default learn)
  "hours": 8,                 // R unless kind is checkpoint
  "tier": "core",             // core | advanced | optional. Only core is planned and counted in progress.
  "what": "What it is, one or two sentences.",
  "why": "Why it matters for their goal.",
  "prerequisites": ["topicId"],
  "steps": ["Imperative step.", "..."],            // 3-7 steps; drive the Today panel's "next step"
  "outOfScope": "What not to do here.",
  "doneWhen": "An observable result.",
  "resources": [{"title": "Tofugu: Learn Hiragana", "url": "https://...", "note": "Which part to use."}],
  "goals": ["N4"],            // override the phase goals for this topic
  "usedBy": ["topicId"],      // extra "Topics that use this" links (prerequisite links are automatic)
  "recall": [{"q": "Read aloud: さくら, ねこ.", "a": "sakura, neko."}]   // optional; see below
}
```
- `kind`: `learn` (read, watch, understand; left column), `study` (theory, exercises; left
  column, "Study"), `build` (make or practice something; right column), `checkpoint`
  (0 h; a diamond under the phase; one per phase).
- Progress counts topic hours; a step is worth `hours / steps`.
- `recall` (optional, UI kit): 2–4 questions with short answers that someone who finished the topic
  can answer from memory. After the topic is done they come back in the review queue a day, three
  days, a week, three weeks and two months later (references/learning-science.md, principles 1–2).
  `a` is the answer key, shown only after the person has tried. The live page does not show them yet.

## goals

```jsonc
{
  "id": "N4", "title": "Pass JLPT N4", "subtitle": "December exam", "tag": "Primary",
  "why": "Why this goal and when to go for it.",
  "meta": "Optional short fact, e.g. a salary range or exam fee.",
  "url": "https://... optional link",
  "requirements": [{"label": "Grammar", "topics": ["g1", "g2"]}]
}
```
`tag` colors: Bridge, Primary, Secondary, Stretch, Goal, Option, Longterm; anything else is grey.

## milestones

```jsonc
{"label": "Book the exam", "afterPhases": ["C3", "V2"]}
```
A red line at the end of the latest of these phases, with its date.

## labels (all optional)

```jsonc
{
  "goals": "Goals", "goal": "goal", "goalsAll": "All goals",
  "kinds": {"learn": "Learn", "build": "Build", "study": "Study", "checkpoint": "Checkpoint"},
  "milestonesRow": "Milestones", "primaryPath": "Primary goal path",
  "dodBar": "Tick a question only when you can answer it clearly, without notes."
}
```

## theme

The UI kit theme config (`ui-kit/README.md`, Theme). Use it when the person asks for a look;
otherwise leave it out.

```jsonc
"theme": {"preset": "playful", "mode": "light", "accent": "coral"}
```
- `preset`: `precision` (dense, for engineers), `board`, `community`, `playful` (rounded, for beginners and habits).
- `mode`: `light` or `dark`; the page's Light/Dark button and the system setting override it per browser.
- Optional: `accent` (`blue teal green amber coral ink`), `radius` (`sharp soft round`),
  `density` (`compact comfortable spacious`), `font` (`inter nunito system mono`), `depth` (`flat press`).

## about, notes

```jsonc
"about": {"summary": "Tools and how to use the plan", "glossaryTitle": "Tools",
          "glossary": [["Anki", "Flashcards with spaced repetition."]],
          "howTo": ["Set your start date in the Today panel.", "..."]},
"notes": {"goals": "...", "schedule": "...", "footer": "..."}
```
Missing notes get sensible defaults; a missing `about` hides the panel.
