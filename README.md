# roadmap-anything

A Claude skill that builds a personal learning roadmap for any topic. It interviews the person,
writes a plan, checks it, and delivers it as one HTML page, a Claude artifact with synced progress,
or an Astro project that depends on the UI kit as a package.

The page has a **Today** view with the next step of each session, every track as a lane of phases,
a topic drawer with steps and resources, a day-by-day plan built from the person's own hours and
breaks, goals with readiness, checkpoints, spaced reviews, and saved progress.

## How it works

A roadmap is a folder with two files:

- `brief.json`: what the person asked for, from the interview (`references/intake.md`).
- `roadmap.json`: the plan, written to `references/roadmap.schema.json`.

One CLI does the rest:

```
node scripts/roadmap.mjs check   my-plan                       # check both files, plan the months
node scripts/roadmap.mjs page    my-plan                       # → my-plan/roadmap.html
node scripts/roadmap.mjs project ~/my-site my-plan             # an Astro project (--hosting, --kit local)
```

`check` validates both files against their schemas, the references between ids, and that the
roadmap agrees with the brief. Then it plans every phase's months from the start date, skipping
breaks, and writes them back. `page` and `project` run `check` first and stop on any error.

`SKILL.md` is the skill itself: the rules, the workflow, and everything a person can ask for later.

## Layout

| Path | What it is |
|---|---|
| `SKILL.md` | The skill: the hard rule, the workflow, later requests, publishing |
| `scripts/roadmap.mjs` | The CLI (`check`, `page`, `project`) |
| `scripts/build_roadmap.py` | Checker and month planner (Python 3.9+, standard library only) |
| `scripts/schema_check.py` | The JSON Schema validator it uses |
| `scripts/project.mjs` | Writes the Astro project files |
| `references/` | Both schemas, the interview, the schema guide, the writing guide, the learning science |
| `examples/japanese-n4/` | A complete example brief and roadmap |
| `ui-kit/` | 23 themeable Astro widgets, 4 presets and the roadmap page; also the `roadmap-ui-kit` package (an Astro integration and the `roadmap-kit check` CLI). See `ui-kit/README.md` |
| `build/`, `roadmaps/` | Local built pages and personal roadmaps (not in git) |

## Develop

```
npm install && npm install --prefix ui-kit
npm run dev --prefix ui-kit   # styleguide, the example roadmap, layout lab
npm run format                # Prettier (JS, TS, Astro, CSS) and Ruff (Python)
npm run lint                  # ESLint, Stylelint, Ruff
npm run check                 # formatting, lint, then the kit's check: types, types vs schema, Python vs JS checker
```

The root `package.json` holds only dev tooling; the kit's own dependencies are in `ui-kit/`.
Ruff runs through `uvx` ([uv](https://docs.astral.sh/uv/)), so there is nothing to install for Python.

Code style, enforced by the tools above:

- Prettier formats everything except Markdown and roadmap JSON (`.prettierignore`).
- CSS classes are BEM in kebab-case (`rm-card__head--active`); a widget's private custom
  properties start with `_` (`--_c`). Kit CSS lives in `@layer rm.*`.
- Widgets read saved progress through `ui-kit/src/lib/store.ts` and dates through `dates.ts`,
  never `localStorage` or `toISOString()` directly.

## Install

Copy the folder into `~/.claude/skills/` for Claude Code, or zip it without `ui-kit/node_modules`
and add it as a skill in Claude.
