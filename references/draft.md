# Legacy compact authoring

This describes the existing compiler for older projects. New roadmaps use only
[roadmap.json](schema.md). Do not create a draft during single-file generation.

Save `draft.json` beside `brief.json`. Use standard roadmap fields with topics nested in phases.
The compiler fills schemaVersion, learner background, outcome, hours and dated deadline, language,
theme, days, when, start date and breaks from the brief. It plans months and the weekly rhythm.
For a custom rhythm, give `schedule.week` alone and match the brief's daily totals.

Its `brief.json`, as the old intake wrote it:

```json
{"schemaVersion":1,"goal":{"type":"skill","outcome":"Read kana"},"start":{"background":"Beginner"},"time":{"hoursPerWeek":6,"days":{"tue":1,"thu":1,"sat":3,"sun":1}},"output":{"type":"page"}}
```

A minimal example showing syntax. Follow `authoring.md` for full topic depth.

```json
{
  "title":"Reading kana","key":"kana",
  "tracks":[{"id":"jp","name":"Japanese","kind":"main"}],
  "phases":[{
    "id":"J1","track":"jp","label":"Japanese 1","title":"Hiragana",
    "summary":"Read kana without romanization.",
    "definitionOfDone":["Can you read さくら aloud?"],
    "topics":[
      {"id":"cards","kind":"build","title":"Hiragana cards","hours":3,
       "what":"Build a deck for all 46 basic characters.","why":"Read textbook prompts unaided.",
       "steps":["Copy the chart onto cards.","Shuffle and read each card.","Write missed kana from memory."],
       "resources":[{"title":"Your textbook","note":"Hiragana chart"}],
       "recall":[{"q":"Read ねこ.","a":"neko"}],"done":"Read all 46 cards correctly in two minutes."},
      {"id":"test","kind":"checkpoint","title":"Timed reading","needs":["cards"],
       "done":"A partner confirms 46 correct readings in two minutes."}
    ]
  }]
}
```

- IDs use 1–40 letters, digits, hyphens or underscores. Use 1–4 main tracks and at most one
  each of foundation, fundamentals and practice. Topic kinds are learn, study, build, checkpoint.
  Use at most one checkpoint per phase. Omit its hours. Default tier is core, or advanced in
  an advanced phase. `done` and `needs` expand to `doneWhen` and `prerequisites`.
- Optional goals use `{"id":"g","title":"…","why":"…"}`, milestones `{"label":"…","afterPhases":["J1"]}`.
  See `schema.md` for optional fields. Supply plain text.
- Reuse a sibling's **compiled** topic with `"rust-systems/env"` in the topics array or
  `{"from":"rust-systems/env","hours":4,"needs":[],"goals":null}`. Overrides replace whole fields.
  Null removes an inherited field. Phase is automatic. Check prerequisites, goals, level and
  language. Recompile the sibling first if its draft changed. Keep source folders available.
- Put repeated resources in `resources.json`, e.g. `{"book":{"title":"Kana workbook"}}`.
  Mix inline objects, local IDs, sibling IDs and per-topic notes in `resources`, e.g.
  `["book",{"ref":"library/grammar","note":"Exercise 3"}]`. Use `inspect <folder> --registry`
  for IDs and titles. A registry-only sibling needs just `resources.json`.
- `inspect <folder>` prints [phase id, track id, title, topic ids] rows. Add `--phase ID`,
  `--topic ID`, `--week` or `--resources` for selected content. These commands read the draft when present.
- `compile <folder> --batch` checks the accumulated draft silently without planning or writing.
  Include all tracks and referenced goals and phases, plus at least one topic. Empty phases and
  forward topic links wait for the full check. `check <folder>` validates without writing.
  Only legacy `compile <folder>` replaces `roadmap.json` on success. Before switching to standalone
  edits, run `migrate <folder>` (in place, with a backup) or `import <folder> <new-folder>` (a copy).
  Use `--quiet` for errors only.
- `verify <folder>` lists pending [hash, URL, titles] rows. It makes no network requests.
  After checking the actual pages, pass their hashes together to `verify <folder> --confirm HASH ...`.
  Confirmations expire after 30 days in `.roadmap-verified.json` in the parent folder. Changed
  URLs or title sets need fresh review. Use `--refresh` to list all links regardless of cache.
