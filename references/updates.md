# Updating a roadmap

Change the brief first (the field, plus `{"on": "<today>", "change": "<what and why>"}` in
`changes`), then the source, then `check`, then deliver as before. `check` replans months;
`--keep-months` keeps them.

When `draft.json` exists, edit it. Its schedule, language, theme and learner defaults come from
the brief. Update any explicit overrides too, including a custom week. Otherwise edit only the
affected sections of `roadmap.json`. Inspect by id before editing. Never rewrite unchanged topics.
Keep topic ids stable for saved progress. Verify changed resource URLs before delivery.

| They ask | Change |
|---|---|
| Add a track/phase/topic, shorter, deeper | Topics and phases; move tiers (`core`, `advanced`, `optional`); split or merge |
| "I already know X" | Offer the placement check; set `start.placement`; mark topics `tier: "optional"` |
| Fewer hours, other days or times | Brief `time.days`, `hoursPerWeek`, `when`; roadmap `schedule.hoursPerDay`, `when` |
| Away from … to …, starting later | `time.breaks` / `time.startDate`, same in `schedule` |
| Behind, or a weekly-review choice | Lighter week: the page applies it itself; change hours only if they want it for good. Move optional later: `tier: "optional"`. Later end: `deadline`. Plans run late; never frame it as failure |
| They paste "Please update my roadmap …" | A request the page wrote (weekly review). Its change, forecast and when-and-where are the person's; apply them as above. Keep `key` |
| They lost progress, or use a new device | "Your data" in the page's top bar: download a backup, restore it on the other device. An artifact syncs by itself |
| Another look | `output.theme` and `theme` |
| Another language | `language` in both; translate text; keep ids and `key` |
| Another delivery | `output.type` (`output.astro`). Same slug for an artifact, same folder for a project |
| Add to my Astro project | `project <dir> <slug>`; the start page becomes an index |
| Newest design | `project <dir>` with no folders, or `npm update roadmap-ui-kit` in the project; then build |
| The plan as data | Give them both JSON files |
| Move from the older page design | Write a brief, deliver with the same `key`: the new page takes over progress |

Never change `key` (or the title, without a `key`) of a roadmap in use: progress is stored under it.
