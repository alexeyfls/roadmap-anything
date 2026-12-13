# roadmap-anything

A Claude skill that interviews a person, writes a learning roadmap for any topic, checks it, and
delivers it as one HTML page, a Claude artifact with synced progress, or an Astro project.
`SKILL.md` is the skill itself.

```
node scripts/roadmap.mjs check   my-plan             # check brief.json + roadmap.json, plan the months
node scripts/roadmap.mjs page    my-plan             # → my-plan/roadmap.html
node scripts/roadmap.mjs project ~/my-site my-plan   # Astro project (--hosting, --kit local)
```

## Layout

| Path | What |
|---|---|
| `SKILL.md` | The skill: rules, workflow, later requests |
| `scripts/` | CLI (`roadmap.mjs`), checker and planner (`build_roadmap.py`, stdlib only), schema validator, project writer |
| `references/` | Schemas, intake, schema guide, writing guide, learning science |
| `examples/japanese-n4/` | A complete brief and roadmap |
| `ui-kit/` | Widgets, the live page and the `roadmap-ui-kit` package (`ui-kit/README.md`) |
| `tools/` | Page snapshot and performance checks |
| `build/`, `roadmaps/` | Local output and personal roadmaps (not in git) |

## Develop

```
npm install && npm install --prefix ui-kit
npm run dev --prefix ui-kit   # styleguide, live example, layout lab
npm run format                # Prettier + Ruff
npm run lint                  # ESLint, Stylelint, Ruff
npm run check                 # format, lint, types, types vs schema, Python vs JS checker

node tools/snapshot.mjs page.html > after.json   # what each view shows with saved progress; diff across refactors
node tools/perf.mjs page.html --cpu 4            # size, DOM, load, script and layout time
```

The tools use system Chrome (`CHROME_PATH` to override). Ruff runs via `uvx`.

- A new roadmap field changes the schema, both checkers and `ui-kit/src/lib/roadmap.ts`; `npm run check` proves they agree.
- CSS: BEM classes (`rm-card__head`), private variables `--_x`, everything in `@layer rm.*`.
- Widgets use `lib/store.ts` and `lib/dates.ts`, never `localStorage` or `toISOString()` directly.
- Prettier skips Markdown and roadmap JSON.

## Install

Copy the folder to `~/.claude/skills/`, or zip it without `ui-kit/node_modules` and add it as a skill.
