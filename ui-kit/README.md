# Roadmap UI kit

An Astro styleguide with 23 themeable widgets for learning roadmaps. A skill uses it to build a roadmap page in the look a person asks for: it picks widgets from the catalogue, maps the roadmap JSON to their props, and applies one theme config.

```
npm install
npm run dev        # styleguide at /, example roadmap at /preview/, layout lab at /lab/layouts/, catalogue at /registry.json
npm run build      # static site in dist/
npm run check      # types, types vs the schema, python vs js checker
npm run build:page -- <roadmap.json> <out.html>  # one self-contained page (the skill runs this via `roadmap.mjs page`)
```

## Use it as a package

The kit is also the `roadmap-ui-kit` package. An Astro project depends on it, so updating the package
updates every roadmap page to the newest design and widgets, while the roadmaps stay the person's own.
`node ../scripts/roadmap.mjs project <dir> <roadmap folder>` sets such a project up; by hand it is:

```
my-site/
  astro.config.mjs        import roadmapKit from 'roadmap-ui-kit'
                          export default defineConfig({ integrations: [roadmapKit()] })
  roadmaps/
    japanese-n4/roadmap.json   (+ brief.json, checked against it when present)
    spanish-a2/roadmap.json
  package.json            "build": "roadmap-kit check && astro build"
```

- One roadmap is served at `/`; several get an index at `/` and a page at `/<folder>/`. Folder names:
  lowercase letters, digits and `-`. `roadmapKit({ dir: 'plans' })` reads another folder.
- Every roadmap is checked against the schema (and its brief) when the site loads; a build stops on
  any error, `astro dev` logs it and reloads when you fix the file. Phases without `months` get a
  warning: run the skill's `roadmap.mjs check` on the folder to plan them.
- `roadmap-kit check [dir]` runs the same check from the command line (the JavaScript port of
  skill's Python checker; `npm run check` here proves both give the same errors).
- Your own pages can use the parts directly: `roadmap-ui-kit/LiveRoadmap.astro`,
  `roadmap-ui-kit/widgets/<Name>.astro`, `layout/*`, `primitives/*`, `lib/*`, `styles/*`,
  `roadmap-ui-kit/registry`, and the schemas at `roadmap-ui-kit/schema/*.schema.json`. The loaded
  roadmaps are in `virtual:roadmap-kit/roadmaps`.
- Install and update from npm: `npm install roadmap-ui-kit astro`, later `npm update roadmap-ui-kit`
  (within the same 0.x minor) or `npm install roadmap-ui-kit@latest`. To try kit changes before they
  are published, `roadmap.mjs project <dir> --kit local` puts a packed copy in `vendor/`.
- `npm pack` copies the schemas from `../references/` into `schema/` first (`prepack`).

## Theme

Every widget reads only `--rm-*` tokens (`src/styles/tokens.css`). There are seven axes, set as attributes on `<html>` or on any element to scope them:

| Attribute | Values | Note |
|---|---|---|
| `data-rm-theme` | `precision`, `board`, `community`, `playful` | The preset. Sets neutrals, radius, density, face, depth and accent together. |
| `data-rm-mode` | `light`, `dark` | A nested preset scope inside a dark page stays dark unless it asks for `light`. |
| `data-rm-accent` | `blue`, `teal`, `green`, `amber`, `coral`, `ink` | Soft tints and heatmap shades are derived from it. |
| `data-rm-radius` | `sharp`, `soft`, `round` | |
| `data-rm-density` | `compact`, `comfortable`, `spacious` | Scales every spacing token. |
| `data-rm-font` | `inter`, `nunito`, `system`, `mono` | |
| `data-rm-depth` | `flat`, `press` | `press` adds a solid bottom edge to cards and buttons. |

The styleguide's Theme panel writes these attributes and prints the config to store with a person's roadmap:

```json
{ "theme": { "preset": "playful", "mode": "dark", "accent": "coral" } }
```

`preset` goes on `data-rm-theme`. Every other key goes on `data-rm-<key>`. `Base.astro` takes the same object as its `theme` prop.

For anything finer, set the variable itself: `style="--rm-accent:#0a7"` on a widget, or your own CSS. All kit CSS is in `@layer rm.*`, so unlayered CSS always wins without `!important`.

### Presets

| Preset | Look | For |
|---|---|---|
| Precision | Dense, hairline borders, dark by default | Engineers and power users |
| Board | Crisp planning surface, coloured tags | Work and team plans |
| Community | Warm and soft, with votes and a changelog | Shared roadmaps |
| Playful | Rounded, pressable, celebratory | Beginners and habits |

These take ideas from issue trackers, planning boards, public feedback boards and interactive learning apps. They don't copy any product's code, assets or brand colours.

## Layout

Build pages with `RoadmapLayout` (`src/components/layout/`): sections of widget items, which the packer in `src/lib/layout.ts` places into full-width rows (full, main + rail, halves, thirds, collection) on one 12-column grid with one gutter. Whatever widgets a person picks, edges, gutters and row heights line up. Every widget's `layout` entry in the registry says which widths it takes and whether it brings its own card surface. The rules are in `LAYOUT.md`; `/lab/layouts/` runs random selections through the same renderer.

## The study loop

The widgets are chosen and tuned by the research in `../references/learning-science.md`. A roadmap page helps when it runs a loop: plan the week, review what is due, do one concrete step, wrap up from memory, check yourself at the end of a phase. Every registry entry has a `role`:

- **core**: runs the loop; every page has it (Today, Review queue, Session wrap-up, Weekly review, Week rhythm, Step checklist, Topic drawer, Checkpoint).
- **support**: orientation and motivation (maps, phase cards, timeline, goals, streak, stats).
- **situational**: team, community or plan-editing pages only (board, priority matrix, vote list, changelog).

Each entry also has an `evidence` line. `pageRecipe` in `src/registry.ts` (and in `/registry.json`) gives the default page order; `/preview/` is built from it.

## Widgets

The full catalogue is in `src/registry.ts`, also served as `/registry.json`. Each entry lists the widget's file, its `role` and `evidence`, what it's for (`use`), where its data comes from (`data`), its props and the events it emits.

| # | Widget | Use |
|---|---|---|
| 01 | Roadmap header | Title, promise, overall progress, key facts |
| 02 | Stat tile | One number, change, sparkline |
| 03 | Progress ring | Percentage for a plan, track or goal |
| 04 | Today panel | Reviews due, then today's sessions with next steps, when and where, and where you stopped |
| 05 | Path map | A phase as a winding path of nodes; a whole roadmap as a prerequisite graph or, for large roadmaps, as track lanes of phase cards |
| 06 | Track switcher | Tabs for tracks or views (segmented, underline, pills) |
| 07 | Phase card | Phase summary with progress (card or row) |
| 08 | Topic card | One topic with status and step dots |
| 09 | Topic drawer | Side sheet with steps, done when, resources |
| 10 | Step checklist | Steps saved in the browser |
| 11 | Roadmap board | Now / Next / Later columns |
| 12 | Timeline | Phases across months, today line, milestones |
| 13 | Week rhythm | The weekly study pattern, with time and place per day |
| 14 | Activity heatmap | Hours per day as a calendar |
| 15 | Streak card | Weeks on plan (rest days and one miss never break it), best run, this week, how to make up a miss |
| 16 | Goal card | Goal readiness per requirement |
| 17 | Priority matrix | Value × effort quadrants |
| 18 | Vote list | Upvotable ideas with status |
| 19 | Changelog | Dated plan changes on a rail |
| 20 | Checkpoint | Definition-of-done questions, answered from memory before the key is shown, then rated |
| 21 | Review queue | Finished topics' recall questions on growing gaps, mixed across topics |
| 22 | Session wrap-up | Recall from memory, time spent, how hard, where to start next time |
| 23 | Weekly review | Planned vs done, forecast at the real pace, plan change, next week's when and where |

Every widget also takes `theme` (a `ThemeScope` for that widget only), `class` and `style`.

## From roadmap JSON to props

Widgets never read the roadmap JSON themselves. The helpers in `src/lib/`:

| Module | What it has |
|---|---|
| `roadmap.ts` | The schema types (checked against the schema by `npm run check`) and `overall`, `phaseStats`, `topicStatus`, `goalReadiness`, `trackColor`, `storageKey` |
| `scope.ts` | `ThemeScope`, `scopeAttrs(theme)` (a theme as `data-rm-*` attributes), `vars({...}, style)` (CSS variables for a root `style`), `fmtHours` |
| `dates.ts` | Days as `YYYY-MM-DD` in the person's time zone: `today`, `addDays`, `mondayOf`, `daysBetween` |
| `store.ts` | `load(key, fallback)` and `save(key, value)`: JSON in localStorage that never throws |
| `livePage.ts`, `live.ts` | The live page: props for the first paint, and the client layer that repaints from saved progress |

`src/lib/demo.ts` maps the example roadmap (`../examples/japanese-n4/roadmap.json`) to props for every widget. Treat it as the reference mapping.

`src/pages/preview/index.astro` shows a whole page put together the way the skill would build one.

## Events

Widgets talk to each other through DOM events:

| Event | Fired by | Detail |
|---|---|---|
| `rm:open-topic` | any `[data-rm-open-topic]` element | `{ id }` (the drawer listens) |
| `rm:steps` | Step checklist | `{ topic, done, total }` |
| `rm:checkpoint` | Checkpoint | `{ phase }` |
| `rm:review` | Checkpoint (Shaky or Missed) | `{ source, q, a, rating }` (the review queue adds it for tomorrow) |
| `rm:reviewed` | Review queue | `{ id, rating, due }` |
| `rm:reviews-done` | Review queue | `{ count }` |
| `rm:session` | Session wrap-up | `{ date, topic, hours, recall, feel, next }` |
| `rm:week-plan` | Weekly review | `{ choice, when, at }` (the skill applies the choice to the JSON) |
| `rm:vote` | Vote list | `{ id, voted }` |
| `rm:tab` | Track switcher | `{ id }` |

Progress is saved in localStorage under `<storageKey>:steps:<topic>`, `<storageKey>:dod:<phase>` (ratings per question; older boolean ticks read as "got"), `<storageKey>:review` (review schedule), `<storageKey>:review-extra`, `<storageKey>:log` (wrap-ups), `<storageKey>:activity` (hours per day), `<storageKey>:week-plan` and `<storageKey>:votes`. Pass the roadmap's `key` as `storageKey`.

## Publishing

Bump `version` (0.x: a new minor for changes that need a project to change, a patch otherwise), then
`npm publish` here. `prepublishOnly` runs `npm run check` and `prepack` copies the schemas; the demo
mappers of the demo data (`src/lib/demo*.ts`) are not in the package. MIT licensed.

## Packaging note

`ui-kit/` sits inside the skill folder. Leave out `ui-kit/node_modules`, `ui-kit/dist`, `ui-kit/schema`, `ui-kit/shots` and `*.tgz` when you zip the skill.
