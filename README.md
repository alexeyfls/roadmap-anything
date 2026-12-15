# roadmap-anything

A Claude skill that interviews a person, writes a learning roadmap for any topic, checks it, and
delivers it as one HTML page, a Claude artifact with synced progress, or an Astro project.
`SKILL.md` is the skill itself.

```
node scripts/roadmap.mjs check   my-plan             # check brief.json + roadmap.json, plan the months
node scripts/roadmap.mjs page    my-plan             # → my-plan/roadmap.html
node scripts/roadmap.mjs project ~/my-site my-plan   # Astro project (--hosting, --kit local)
```

## Compact generation

Use [the draft format](references/draft.md) for new plans. Keep the brief, draft and optional
resource registry together. Only the compiled roadmap and brief are needed by the renderer.
Existing plans without drafts keep working.

```sh
node scripts/roadmap.mjs inspect examples/japanese-n4 --topic hira
node scripts/roadmap.mjs compile my-plan --batch    # validate work in progress without writing
node scripts/roadmap.mjs verify my-plan             # list links for review
node scripts/roadmap.mjs check my-plan --quiet      # compile and plan, errors only
node scripts/roadmap.mjs page my-plan               # recompile and build HTML
```

When `draft.json` exists, edit it. A full compile, check, page or project build replaces
`roadmap.json` from the draft. Sibling references resolve against saved roadmap or registry
files each time. Verification is a separate review step. Builds do not contact external sites
or require a cache. Keep the local confirmation cache private.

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
npm test                      # roadmap authoring CLI tests
npm run check                 # format, lint, authoring, types, types vs schema, Python vs JS checker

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
