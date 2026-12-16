# roadmap-anything

A Claude Code skill that turns a learning goal into a weekly study plan. Open it in your browser, work through each session, and check what you remember. The page works offline.

[![Watch the roadmap-anything demo (35 seconds)](assets/roadmap-anything.png)](assets/roadmap-anything.mp4)

[▶ Watch the demo (35 seconds)](assets/roadmap-anything.mp4)

> **⚠️ Vibecode alert**
>
> I just wanted to build a study plan for myself. I vibe-coded this and decided to share it in case it helps you too.

## Install in Claude Code

Run these commands one at a time in [Claude Code](https://code.claude.com/docs/en/plugins/install).

```text
/plugin marketplace add alexeyfls/roadmap-anything
/plugin install roadmap-anything@roadmap-anything
```

If the skill doesn’t show up, run `/reload-plugins`.

## Make your first roadmap

Tell Claude **what you want to learn**, **what you already know**, and **how much time you have**.

> Use roadmap-anything to help me prepare for JLPT N4. I can read hiragana and katakana. I have seven hours a week, but only 20 minutes a day on weekdays.

Claude gives you a **roadmap.html** file. Open it in your browser to see what to do today, answer review questions, and mark tasks complete.

To build the page, Claude needs Python 3.9+, Node.js 22.23.4+, and npm 9.6.5+. You can ask Claude to check your setup first or ask for an outline in chat without installing those tools.

## What else can I ask for?

| Goal                    | Try saying…                                                               |
| ----------------------- | ------------------------------------------------------------------------- |
| Preview the plan        | “Show me the topics and estimated hours in chat before building it.”      |
| Change my schedule      | “I’m down to four hours a week. Keep Sundays free.”                       |
| Plan a break            | “I’m away August 3–10. Move those sessions and show my new end date.”     |
| Estimate my finish date | “Use my progress backup to estimate when I’ll finish at my current pace.” |
| Export the plan         | “Give me the scheduled plan as JSON.”                                     |

**Keep the original roadmap folder** so Claude can update your plan later. Your progress is saved separately in your browser. Use **Your data** on the page to export a backup. Claude can use it to estimate your finish date, and you can import it in another browser.

<details>
<summary>Command-line reference</summary>

From the repo root, run `node scripts/roadmap.mjs` followed by a command below. Replace `<folder>` with the folder containing your [roadmap.json](references/schema.md).

| Command                                  | What it does                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------- |
| `page <folder>`                          | Build `roadmap.html`. The first build installs dependencies with npm.           |
| `check <folder> --out planned.json`      | Validate the plan and save the scheduled JSON.                                  |
| `inspect <folder>`                       | Show the plan structure and IDs.                                                |
| `adjust <folder> --hours 4 --dry-run`    | Preview a four-hour week for an automatic schedule. Remove `--dry-run` to save. |
| `replan <folder> --progress backup.json` | Estimate a finish date without changing the plan.                               |
| `verify <folder>`                        | List links that need checking without opening them.                             |
| `project <dir> <folder>`                 | Create an Astro site in `<dir>` with GitHub Pages settings by default.          |

[Updates and forecasts](references/updates.md) · [Astro and Claude artifacts](references/workflow.md) · [Example roadmap](examples/japanese-n4/)

</details>
