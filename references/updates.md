# Existing plans

Reuse the source and target. For Astro, use `roadmaps/<name>` if the original is missing. For legacy drafts, briefs or upgrade notices, preview `migrate <folder> --dry-run`, then migrate once and mention `.backup/`.

## Change only what’s needed

- Temporary lighter week → use the page’s weekly review.
- Combine options in `adjust <folder>`. It validates, backs up and saves. Preview with `--dry-run`. Use `--hours 6` to scale automatic hours, `--deadline YYYY-MM-DD`, `--break FROM TO` (inclusive, needs start), `--theme playful` or `--optional ID` (resolve core dependents first).
- For manual edits use `inspect <folder> --lines` with `--topic ID`, `--phase ID` or `--fields schedule learner`. Read only that range (1-based, inclusive, null if absent). For minified files omit `--lines` and edit exact text. Keep weekly hours, sessions, times and write-ups consistent.
- Find IDs with `inspect <folder> --search "words"` or plain inspect. Before scope edits check `--dependencies ID`, goals and checkpoints.

Keep key, topic IDs, step and recall order. Reword in place or append. Confirm removal of started work. Use `check <folder> --accept-progress-change` only with explicit acceptance and `--rekey` only for intentional resets.

[Deliver](../SKILL.md#deliver) once to the same slug or project unless requested otherwise. Use “Your data” for transfers. Add `--full` for all warnings and links or `--keep-months` to preserve explicit months on JSON export.

## Forecast only

Run `replan <folder> --progress <backup.json>` or add `--progress` to adjust. Pass a recent “Your data” export by path only. Never paste or publish it. Use `--as-of YYYY-MM-DD` to override today. Ticks estimate completion, logs estimate pace. Without a backup report full-plan estimates. Forecasts need no rebuild.
