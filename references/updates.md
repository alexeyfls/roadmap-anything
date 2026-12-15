# Updating a roadmap

Edit only the affected parts of `roadmap.json`. Keep `key` (or the title when no key exists)
and existing IDs stable so the learner keeps their progress. Use `inspect <folder>` for a compact
outline and `--topic ID`, `--phase ID` or `--week` for details. Review changed URLs and run
the requested delivery command again. Use the same artifact slug or Astro project directory.

## Check for older formats before editing

- A sibling `draft.json` takes precedence. Running check, page or project there regenerates
  the roadmap and can discard direct edits. Use a separate working folder containing only
  the last compiled `roadmap.json`. Preserve the original source files and tell the learner
  where the standalone version lives. If the draft contains newer changes, compile it with
  the existing CLI first and use the successful output.
- A sibling `brief.json` adds consistency checks. When a requested change would conflict with
  it, use the separate standalone folder approach. Never delete or rewrite the old inputs.
- For a standalone plan, edit the existing file in place.

## Common requests

| Request | Action |
|---|---|
| Add, shorten or deepen content | Adjust topics, prerequisites, phases and tiers. Keep unaffected IDs. |
| Known material | Offer placement and mark known topics optional. |
| Change weekly availability | Adjust `schedule.hoursPerDay` or the custom `schedule.week`, plus `when` and any learner hours. |
| Change dates | Update the start date, breaks or deadline. Compare the new forecast with the learner's goal. |
| Apply a weekly review | Use the learner's actual pace and proposed change. A temporary lighter week can be applied in the page. |
| Change theme or language | Update `theme` or `language` and translate content as needed. |
| Change delivery | Run the chosen command with the same plan. For data alone return the checked JSON. |
| Restore progress | Use “Your data” to transfer a backup. An artifact with sync already shares progress. |

`check` normally replans months. Use `check <folder> --keep-months` when preserving existing
months in the checked JSON is explicitly requested. Page and project commands replan.
