# Updating a roadmap

The learner's progress is saved in their browser under the roadmap's `key`, with ticks per topic
`id` and step position. An update succeeds when the requested change is made and the saved
progress still means the same thing.

## 1. Upgrade an older folder once

If a command prints `note: this folder uses an older format`, or the folder has `draft.json` or
`brief.json`, run `migrate <folder> --dry-run`, then `migrate <folder>`. It upgrades the folder in
place to one current `roadmap.json`: it converts a legacy draft, folds the brief into `learner` and
`schedule`, pins the progress key, and drops calculated and unused fields. IDs and the key are
never changed. It refuses to write a plan that would fail the check, and keeps the previous files
in `<folder>/.backup/<time>/`. Tell the learner it ran. For an Astro project, migrate the source
folder and run `project` again. With only the project, migrate `<project>/roadmaps/<name>` itself.
Running `project <dir>` with no folders moves the project to the current kit.

## 2. Find the change without reading the whole file

Never read all of `roadmap.json`, the HTML or kit files. A large plan is over 50,000 tokens.

1. `inspect <folder>` gives one row per phase: id, track, title and topic ids. Skip it when the
   learner named the topics.
2. `inspect <folder> --topic ID` or `--phase ID` shows the content. Use `--week` for sessions.
3. `inspect <folder> --lines --topic ID` (or `--phase ID`) gives `[first, last]` lines in
   `roadmap.json`. Read only that range, then edit it. To add topics, read the last lines of the
   phase's final topic and insert after it, so the topics of a phase stay together.

Match the style of nearby topics. Read `authoring.md` only when you write new topics or phases, and
`schema.md` only for a field you have not seen in the plan.

## 3. Keep progress safe

| Change | Do | Avoid |
|---|---|---|
| Rename the roadmap | Change `title` and keep `key` | Changing `key` loses all progress |
| Rename, move or re-tier a topic | Keep its `id`, change `title`, `phase` or `tier` | A new id for the same topic |
| Split a topic | Keep the original id for the first part, add a new id | Deleting the original |
| Add steps | Append to the end, reword steps in place | Inserting, reordering or deleting steps on a started topic |
| Remove a topic | Ask first when the learner may have started it, else mark it `optional` | Deleting silently |
| Change hours | Edit `hours`. Progress is pro rata | |

The check guards these. It stops on a changed key (pass `--rekey` only when the learner wants a
fresh start) and warns about removed ids and reordered or removed steps. Act on those warnings
before delivering.

## 4. Rebuild and read the short report

Run the same delivery command as before, with the same artifact slug or Astro directory. After the
first check, the report lists only what changed since the last one: topics added, removed and
edited, the old and new duration, phases whose months moved, new warnings and new links to review.
Earlier warnings and links appear as counts. Add `--full` to list everything. Use `check <folder>
--quiet` to validate between steps without spending a report.

## Common requests

| Request | Action |
|---|---|
| Add, shorten or deepen content | Adjust topics, prerequisites, phases and tiers. Keep unaffected IDs. |
| Known material | Offer placement and mark known topics optional. |
| Change weekly availability | Adjust `schedule.hoursPerDay` or the custom `schedule.week`, plus `when` and `learner.hoursPerWeek`. |
| Change dates | Update the start date, breaks or deadline. Compare the new forecast with the learner's goal. |
| Apply a weekly review | Use the learner's actual pace and proposed change. A temporary lighter week can be applied in the page. |
| Change theme or language | Update `theme` or `language` and translate content as needed. Keep ids. |
| Change delivery | Run the chosen command with the same plan. For data alone return the checked JSON. |
| Restore progress | Use “Your data” to transfer a backup. An artifact with sync already shares progress. |

Use `check <folder> --keep-months --out <folder>/planned.json` to export existing phase months when
explicitly requested. Page and project commands replan. `import <old> <new>` still copies a legacy
folder to a new one when the learner wants the original left exactly as it is.
