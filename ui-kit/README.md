# Roadmap UI kit

18 themeable Astro widgets for learning roadmaps, the live roadmap page, and the `roadmap-ui-kit` package.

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
| `data-rm-theme` | `precision` (dense, dark, Geist), `board` (planning, Inter), `community` (warm, Fraunces headings), `playful` (rounded, Bricolage over Nunito, beginners) |
| `data-rm-mode` | `light`, `dark` |
| `data-rm-accent` | `blue`, `teal`, `green`, `amber`, `coral`, `ink` |
| `data-rm-radius` | `sharp`, `soft`, `round` |
| `data-rm-density` | `compact`, `comfortable`, `spacious` |
| `data-rm-font` | `inter`, `nunito`, `system`, `mono` |
| `data-rm-depth` | `flat`, `press` |

A roadmap's `theme` (`{ "preset": "playful", "mode": "dark" }`) maps `preset` to `data-rm-theme`
and other keys to `data-rm-<key>`; `Base.astro` takes it as `theme`. Kit CSS is in `@layer rm.*`,
so your own CSS wins without `!important`.

Icons are Phosphor duotone; `--rm-icon-duo` sets the back layer per preset (Precision 0, a plain
line; Playful strongest). `<Icon weight="bold">` for small sizes, automatic at 14px and below.

Motion is part of the tokens (`--rm-ease-out`, `--rm-ease-spring`): cards rise once when their view
shows, bars and rings fill from empty, a ticked box pops, an in-progress dot breathes. Never on
scroll; reduced motion turns it all off.

## Page

- **Layout**: `RoadmapLayout` packs widget items into aligned rows. Rules in `LAYOUT.md`.
- **Default page**: `pageRecipe` in `src/registry.ts`, four tabbed views (Today, Roadmap, Plan,
  Goals). `LiveRoadmap.astro` builds it; its parts are in `components/live/`.
- **Sheets** (`primitives/Sheet.astro`): the topic drawer and checkpoints. Panels sit in
  `<template>`s and mount on first open.
- **Roles**: each widget is `core` or `support`, with an `evidence` line from
  `../references/learning-science.md`, and a `local` line: what it saves on the device and what
  it leaves to the plan file.

## Local first

A roadmap page has no server. It works offline, and two things live in two places:

| | Where | Who changes it |
|---|---|---|
| **The plan** (`roadmap.json`) | Built into the page | Only the skill. The page never edits it |
| **Progress** (ticks, sessions, reviews, ratings, choices) | This browser's localStorage | The person, on the page |

Rules for widgets:

- **Save here, say so.** Every action saves at once on the device and says "on this device".
  Nothing waits for a network.
- **Never pretend to change the plan.** A choice that needs the plan changed (move optional
  topics, move the end date) is marked "Changes the plan file" and, once saved, shows a request to
  copy and give to Claude. What the page can do itself (a lighter week) it applies right away.
- **Nothing is shared by default.** Personal input stays on the device; offer "Copy" to send it.
- **One learner, no audience.** Widgets that need other people or edit the plan (votes, boards,
  changelogs, priority matrices) were removed: a local page has no one to share them with and
  cannot change the plan.
- **Mistakes are undoable here**, because there is no server to fix them (wrap-up: Undo).
- **Data can leave and come back.** "Your data" in the top bar shows where progress is saved,
  asks the browser not to clear it (`navigator.storage.persist`), and downloads or restores a
  backup file (`<key>-progress-<date>.json`). A dot appears when there is progress a week newer
  than the last backup and nothing syncs it.
- **Copies merge key by key.** The storage hook stamps each progress key's last write or removal
  in `<key>:stamps`. A restored backup and the artifact database (`live/sync.ts`) merge with this
  device key by key, the newer write winning, so offline progress on one device is never wiped by
  a newer copy from another (`live/local.ts`).
- Progress is stored under the roadmap's `key`, so a rebuilt page (a plan change) keeps it.

## Widgets

Full catalogue (props, data, events): `src/registry.ts` or `/registry.json`. Every widget also
takes `theme`, `class` and `style`.

In priority order (`n` in the registry). The core ones run the study loop and come in the order a
session uses them; the support ones orient.

| # | Widget | Role | Shows |
|---|---|---|---|
| 1 | Today panel | core | Today's sessions, next steps, when and where |
| 2 | Review queue | core | Recall questions on growing gaps |
| 3 | Step checklist | core | A topic's steps |
| 4 | Topic drawer | core | Steps, done when, resources |
| 5 | Session wrap-up | core | Recall, time, next start |
| 6 | Checkpoint | core | Phase questions: answer, key, rate |
| 7 | Weekly review | core | Planned vs done, forecast, a plan change (applied here or sent to Claude) |
| 8 | Week rhythm | core | The weekly pattern |
| 9 | Path map | support | Where you are, what is open next |
| 10 | Roadmap header | support | Title, this phase, key facts |
| 11 | Streak card | support | Weeks on plan |
| 12 | Timeline | support | Phases across months |
| 13 | Goal card | support | Readiness per goal |
| 14 | Track switcher | support | Tabs for tracks or views |

## Code map (`src/lib/`)

| Module | Has |
|---|---|
| `roadmap.ts` | Schema types; `overall`, `phaseStats`, `topicStatus`, `goalReadiness`, `trackColor`, `storageKey` |
| `scope.ts` | `scopeAttrs(theme)`, `vars()`, `fmtHours` |
| `dates.ts` | Local `YYYY-MM-DD` days: `today`, `addDays`, `mondayOf`, `daysBetween` |
| `store.ts` | `load`/`save`: localStorage JSON that never throws |
| `clipboard.ts` | `copyText`: how text leaves a page with no server, with a select-the-field fallback |
| `icons.ts`, `iconSvg.ts` | Phosphor icons (MIT, the `@phosphor-icons/core` dependency), duotone and bold. Add one by mapping a kit name to a Phosphor name in `icons.ts`; `iconSvg.ts` reads the SVGs at build time and `Base.astro` puts them in one sprite |
| `events.ts`, `sheet.ts` | `rm:open-topic`, `onMount(selector, init)`, `openPanel(sheet, id)` |
| `livePage.ts`, `live/` | Live page: first-paint props, and the client layer (one module per repainted widget); `live/local.ts` (snapshot, merge), `live/backup.ts` (Your data), `live/sync.ts` (artifact database) |
| `demo.ts` | The reference mapping from the example roadmap to every widget's props |

## Events

| Event | From | Detail |
|---|---|---|
| `rm:open-topic` | `[data-rm-open-topic]` | `{ id }` |
| `rm:steps` | Step checklist | `{ topic, done, total }` |
| `rm:checkpoint` | Checkpoint | `{ phase }` |
| `rm:review` | Checkpoint (Shaky/Missed) | `{ source, q, a, rating }` |
| `rm:reviewed`, `rm:reviews-done` | Review queue | `{ id, rating, due }`, `{ count }` |
| `rm:session`, `rm:session-undone` | Wrap-up | `{ date, topic, hours, recall, feel, next }` |
| `rm:week-plan` | Weekly review | `{ choice, applies: 'page' \| 'plan', when, at }` |
| `rm:tab` | Track switcher | `{ id }` |
| `rm:mount` | `openPanel` | `{ root }` |
| `rm:store` | Live page storage hook | `{ key }` |

localStorage keys, all `<key>:` + `steps:<topic>`, `dod:<phase>`, `review`, `review-extra`, `log`,
`activity`, `start`, `week-plan`. Device-only, never synced or backed up: `mode`,
`stamps`, `updated`, `backed-up`.

When zipping the skill, leave out `node_modules`, `dist`, `schema`, `shots` and `*.tgz`.
