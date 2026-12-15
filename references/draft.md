# Legacy plans only

For new plans use [roadmap.json](schema.md). To upgrade, run `migrate <folder>` with backup or `import <folder> <new-folder>` for a copy.

Legacy `brief.json` supplies learner and schedule defaults. A custom week must match daily totals.

```json
{"schemaVersion":1,"goal":{"type":"skill","outcome":"Read kana"},"start":{"background":"Beginner"},"time":{"hoursPerWeek":1,"days":{"sat":1}},"output":{"type":"page"}}
```

Sibling `draft.json` nests topics in phases. `done` and `needs` expand to `doneWhen` and `prerequisites`.

```json
{
  "title":"Reading kana","key":"kana",
  "tracks":[{"id":"jp","name":"Japanese","kind":"main"}],
  "phases":[{"id":"J1","track":"jp","label":"Japanese 1","title":"Hiragana","summary":"Read vowels.","definitionOfDone":["Can you read あい?"],"topics":[
    {"id":"cards","kind":"build","title":"Vowel cards","hours":1,"what":"Make five cards.","why":"Read kana unaided.","steps":["Write each vowel.","Shuffle.","Read aloud."],"done":"Read all five correctly."},
    {"id":"test","kind":"checkpoint","title":"Reading test","needs":["cards"],"done":"Read five shuffled vowels in ten seconds."}
  ]}]
}
```

- `compile <folder>` replaces roadmap.json on success. Add `--batch` for partial validation without writing.
- Reuse compiled topics as `"sibling/id"` or objects with `from` and field overrides. Null removes inherited fields. Recompile changed siblings first.
- `resources.json` maps IDs to resources. Use inline resources, local IDs or objects with `ref` (sibling/id) and `note`. List with `inspect <folder> --registry`.
