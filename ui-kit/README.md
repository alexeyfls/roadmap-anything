# Roadmap UI kit

23 themeable Astro widgets for learning roadmaps, the live roadmap page, and the `roadmap-ui-kit` package.

```
npm install
npm run dev        # styleguide /, live example /roadmap/, layout lab /lab/layouts/, catalogue /registry.json
npm run build      # static site in dist/
npm run check      # types, types vs schema, Python vs JS checker
npm run build:page -- <roadmap.json> <out.html>   # one self-contained page (what `roadmap.mjs page` runs)
```

## As a package

An Astro project depends on the kit, so `npm update` brings new designs while the roadmaps stay the
person's. `roadmap.mjs project` sets one up:

```
my-site/
  astro.config.mjs   integrations: [roadmapKit()]        (import roadmapKit from 'roadmap-ui-kit')
  roadmaps/<folder>/roadmap.json (+ brief.json)
  package.json       "build": "roadmap-kit check && astro build"
```

- One roadmap is served at `/`; several get an index and `/<folder>/`. `roadmapKit({ dir })` changes the folder.
- Roadmaps are checked on load: `build` stops on errors, `dev` logs them. `roadmap-kit check` is
  the JS port of the Python checker.
- Exports: `LiveRoadmap.astro`, `widgets/*`, `layout/*`, `primitives/*`, `lib/*`, `styles/*`,
  `registry`, `schema/*.schema.json`, and `virtual:roadmap-kit/roadmaps`.
- Not yet on npm: use `roadmap.mjs project <dir> --kit local` (a packed copy in `vendor/`).
- Publish: bump `version` (0.x: minor when projects must change, else patch), `npm publish`.
  `prepack` copies the schemas; `prepublishOnly` runs `check`. MIT.

## Theme

Widgets read only `--rm-*` tokens (`src/styles/tokens.css`), set by attributes on `<html>` or any element:

| Attribute | Values |
|---|---|
| `data-rm-theme` | `precision` (dense, dark), `board` (planning), `community` (warm), `playful` (rounded, beginners) |
| `data-rm-mode` | `light`, `dark` |
| `data-rm-accent` | `blue`, `teal`, `green`, `amber`, `coral`, `ink` |
| `data-rm-radius` | `sharp`, `soft`, `round` |
| `data-rm-density` | `compact`, `comfortable`, `spacious` |
| `data-rm-font` | `inter`, `nunito`, `system`, `mono` |
| `data-rm-depth` | `flat`, `press` |

A roadmap's `theme` (`{ "preset": "playful", "mode": "dark" }`) maps `preset` to `data-rm-theme`
and other keys to `data-rm-<key>`; `Base.astro` takes it as `theme`. Kit CSS is in `@layer rm.*`,
so your own CSS wins without `!important`.

## Page

- **Layout**: `RoadmapLayout` packs widget items into aligned rows. Rules in `LAYOUT.md`.
- **Default page**: `pageRecipe` in `src/registry.ts`, four tabbed views (Today, Roadmap, Plan,
  Goals). `LiveRoadmap.astro` builds it; its parts are in `components/live/`.
- **Sheets** (`primitives/Sheet.astro`): the topic drawer and checkpoints. Panels sit in
  `<template>`s and mount on first open.
- **Roles**: each widget is `core`, `support` or `situational`, with an `evidence` line from
  `../references/learning-science.md`.

## Widgets

Full catalogue (props, data, events): `src/registry.ts` or `/registry.json`. Every widget also
takes `theme`, `class` and `style`.

| Widget | Role | Shows |
|---|---|---|
| Today panel | core | Today's sessions, next steps, when and where |
| Review queue | core | Recall questions on growing gaps |
| Session wrap-up | core | Recall, time, next start |
| Weekly review | core | Planned vs done, forecast, plan change |
| Checkpoint | core | Phase questions: answer, key, rate |
| Step checklist | core | A topic's steps |
| Topic drawer | core | Steps, done when, resources |
| Week rhythm | core | The weekly pattern |
| Roadmap header, Stat tile, Progress ring | support | Title and numbers |
| Path map, Track switcher, Phase card, Topic card | support | Where you are |
| Timeline, Activity heatmap, Streak card, Goal card | support | Schedule, effort, goals |
| Roadmap board, Priority matrix, Vote list, Changelog | situational | Teams, shared plans, plan editing |

## Code map (`src/lib/`)

| Module | Has |
|---|---|
| `roadmap.ts` | Schema types; `overall`, `phaseStats`, `topicStatus`, `goalReadiness`, `trackColor`, `storageKey` |
| `scope.ts` | `scopeAttrs(theme)`, `vars()`, `fmtHours` |
| `dates.ts` | Local `YYYY-MM-DD` days: `today`, `addDays`, `mondayOf`, `daysBetween` |
| `store.ts` | `load`/`save`: localStorage JSON that never throws |
| `icons.ts` | Icon paths; `Base.astro` puts them in one sprite |
| `events.ts`, `sheet.ts` | `rm:open-topic`, `onMount(selector, init)`, `openPanel(sheet, id)` |
| `livePage.ts`, `live/` | Live page: first-paint props, and the client layer (one module per repainted widget) |
| `demo.ts` | The reference mapping from the example roadmap to every widget's props |

## Events

| Event | From | Detail |
|---|---|---|
| `rm:open-topic` | `[data-rm-open-topic]` | `{ id }` |
| `rm:steps` | Step checklist | `{ topic, done, total }` |
| `rm:checkpoint` | Checkpoint | `{ phase }` |
| `rm:review` | Checkpoint (Shaky/Missed) | `{ source, q, a, rating }` |
| `rm:reviewed`, `rm:reviews-done` | Review queue | `{ id, rating, due }`, `{ count }` |
| `rm:session` | Wrap-up | `{ date, topic, hours, recall, feel, next }` |
| `rm:week-plan` | Weekly review | `{ choice, when, at }` |
| `rm:vote` | Vote list | `{ id, voted }` |
| `rm:tab` | Track switcher | `{ id }` |
| `rm:mount` | `openPanel` | `{ root }` |
| `rm:store` | Live page storage hook | `{ key }` |

localStorage keys, all `<key>:` + `steps:<topic>`, `dod:<phase>`, `review`, `review-extra`, `log`,
`activity`, `start`, `week-plan`, `votes`.

When zipping the skill, leave out `node_modules`, `dist`, `schema`, `shots` and `*.tgz`.
