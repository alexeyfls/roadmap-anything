# Updating a roadmap

Edit only the affected parts of `roadmap.json`. Keep `key` (or the title when no key exists)
and existing IDs stable so the learner keeps their progress. Use `inspect <folder>` for a compact
outline and `--topic ID`, `--phase ID` or `--week` for details. Review changed URLs and run
the requested delivery command again. Use the same artifact slug or Astro project directory.

## Check for older formats before editing

- For a legacy draft or a conflicting brief, run `import <old-folder> <new-folder>` once.
  Use a new folder. The command validates the legacy inputs and writes a standalone
  `roadmap.json` with the same IDs, key and custom week. Update that copy and tell the learner
  where it lives. Keep the originals. A draft still takes precedence for legacy reads.
- For a standalone plan, edit the existing file. Checks and exports leave the source intact.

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

Use `check <folder> --keep-months --out <folder>/planned.json` to export existing phase
months when explicitly requested. Page and project commands replan.
