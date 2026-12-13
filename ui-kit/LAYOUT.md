# Layout rules

These rules keep a roadmap page aligned whichever widgets a person picks. The code is
`src/lib/layout.ts` (the packer), `src/styles/layout.css` (the classes) and
`src/components/layout/RoadmapLayout.astro` (the renderer). `/lab/layouts/` puts very different
selections through the same renderer, random ones included. Check it after any change to a
widget or to these files.

## 1. Pages are data, not markup

Build every page with `RoadmapLayout`: an optional header, then sections, each a list of widget
items in reading order.

```astro
<RoadmapLayout header={{ widget: 'roadmap-header', props }} sections={[
  { id: 'today', title: 'Today', items: [
    { widget: 'today-panel', props }, { widget: 'review-queue', props }, { widget: 'streak-card', props },
    { widget: 'session-wrap', props },
  ] },
  { id: 'schedule', title: 'Schedule and goals', items: [
    { widget: 'timeline', props }, { widget: 'goal-card', items: [goalA, goalB] },
  ] },
]} overlay={[{ widget: 'topic-drawer', props }]} />
```

- Don't write page grids by hand (`display: grid` between the page and the widgets). The packer
  places widgets; you only choose them and their order.
- Composite content (tabs holding phase cards and maps) goes in a named slot (`{ slot: 'tracks' }`),
  and inside the slot it uses the same classes: `.rm-row[data-pattern] > .rm-row__grid > .rm-cell`.

## 2. One grid, one gutter, one edge

- **Page:** content is at most 1200px wide (`--rm-page-max`), with side padding of
  `clamp(16px, 4vw, 32px)`. The header, every section heading and every row start and end on
  the same two lines.
- **Grid:** 12 columns.
- **Gutter:** one value, `--rm-gutter` (16px at comfortable density). It is used between
  columns, between rows, inside a rail and between collection cards. Nothing else sets space
  between widgets.
- **Sections:** an `h2` (xl), an optional one-line lead under it, then rows. Sections are 72px
  apart, rows one gutter apart.

## 3. Five row patterns, always full width

| Pattern | Columns | Used for |
|---|---|---|
| `full` | 12 | Wide widgets (timeline, board, wrap-up) and anything left over |
| `main-rail` / `rail-main` | 8 + 4 | A main widget with 1–3 small ones stacked beside it |
| `halves` | 6 + 6 | Two medium widgets |
| `thirds` | 4 + 4 + 4 | Three small widgets |
| `collection` | 12, N equal cards | Several of one widget: stat tiles, rings, phase, topic and goal cards |

A row never ends short of the right edge. The packer keeps your order and only decides who
shares a row:

1. A collection or a full-only widget gets a row of its own.
2. A main widget takes the small widgets after it as its rail (up to 3).
3. Small widgets before a main widget become a rail on the left.
4. Three small widgets in a row make thirds. Two medium ones make halves.
5. A leftover widget joins the row before it if there's room (a rail with space, or halves that
   can become thirds). Otherwise it gets a full row.

Each widget's sizes come from `layout.sizes` in `registry.ts`, preferred first: `full` (12),
`main` (8), `half` (6), `side` (4). An item can override them with `sizes`.

**Collections** pick the column count that leaves the fewest empty slots, up to the widget's
`maxCols`. Five phase cards make 3 + 2, not 4 + 1. Six make 3 + 3.

## 4. Edges line up inside a row

- Cells in a row stretch to the tallest one, so top and bottom edges match.
- In a rail, the last widget grows, so the rail ends on the main cell's bottom edge.
- A stretched card keeps its content at the top, and its footer (the block marked
  `data-rm-foot`: a summary line, the main action, "done when") on the bottom edge. Extra height
  then reads as space inside the card, not as a hole under it.

## 5. One surface per cell

`layout.surface` in the registry says what each widget brings:

- `card`: the widget is a card. The cell adds nothing.
- `panel`: the widget is bare (path map, ring, checklist, changelog). The cell gives it the
  card surface: the same border, radius, shadow and padding as a card.
- `own`: it brings its own structure (header, tabs, board) and sits on the page.
- `overlay`: it is outside the flow (the topic drawer).

So every cell in a row has the same surface, and nothing is a card inside a card. Never wrap a
`card` widget in another card; that's two boxes deep, and the padding doubles.

## 6. One look inside every card

Widgets follow these so they read as one family side by side:

- Padding is `--rm-card-pad`, the same for every card. A widget may set it to 0 only when it
  draws its own edge-to-edge content (the timeline).
- The head is an optional eyebrow (xs, caps), then a title as `h3` in `--rm-text-lg`. Meta
  (a count, badge or icon) sits on the right, aligned to the top. No card title is larger;
  section headings (`h2`, xl) are the only bigger text below the page header.
- Vertical rhythm comes from `gap` on the card (`--rm-space-4` between blocks), not margins.
- The main action is the last block, left-aligned, at least 44px tall, and marked `data-rm-foot`.
- Numbers use `.rm-num` (tabular). Badges, bars and checkboxes come from `base.css`; no widget
  draws its own.

## 7. Narrow widths

Rows are CSS containers, so they respond to their own width, inside a panel as well as at the
window's width:

- **Under 900px:** thirds become 2 + 1, and a main + rail becomes the main widget with the rail
  cards in a row below it. Collections drop to 2 columns.
- **Under 640px:** one column. Order stays as written: the main widget first, then its rail.

## 8. Adding a widget

1. Give it a `layout` entry in `registry.ts`. Set the sizes it truly reads well at, and check
   them at 4 columns (about 370px) if it takes `side`.
2. Root it on `.rm-card` (surface `card`) or leave it bare (surface `panel`). Don't add
   outer margins.
3. Follow section 6. Mark its footer `data-rm-foot`.
4. Add it to the renderer's component map and to `demo` in `src/lib/demoPage.ts`. The lab
   then puts it in random selections.
