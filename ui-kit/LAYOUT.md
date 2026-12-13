# Layout rules

These keep a page aligned whatever widgets it has. Code: `src/lib/layout.ts` (packer),
`src/styles/layout.css` (classes), `src/components/layout/RoadmapLayout.astro` (renderer). Check
`/lab/layouts/` (random selections) after changing a widget or these files.

## 1. Pages are data

```astro
<RoadmapLayout widgets={allWidgets} header={{ widget: 'roadmap-header', props }} sections={[
  { id: 'today', title: 'Today', items: [{ widget: 'today-panel', props }, { widget: 'streak-card', props }] },
  { id: 'goals', title: 'Goals', items: [{ widget: 'goal-card', items: [goalA, goalB] }] },
]} overlay={[{ widget: 'topic-drawer', props }]} />
```

- `widgets` maps ids to components. `allWidgets` (`src/components/widgets/index.ts`) has all;
  pass only what the page renders so only their CSS and scripts ship.
- No hand-written grids between the page and widgets: you choose widgets and order, the packer places them.
- Composite content goes in a named slot (`{ slot: 'tracks' }`) and uses the same classes inside:
  `.rm-row[data-pattern] > .rm-row__grid > .rm-cell`.

## 2. One grid, one gutter

- Page: ≤ 1200px (`--rm-page-max`), side padding `clamp(16px, 4vw, 32px)`; everything shares the same edges.
- 12 columns. One gutter, `--rm-gutter`, between columns, rows, rail items and collection cards.
- Section: `h2`, optional one-line lead, rows. Sections 72px apart, rows one gutter apart.

## 3. Row patterns

| Pattern | Columns | For |
|---|---|---|
| `full` | 12 | Wide widgets and leftovers |
| `main-rail` / `rail-main` | 8 + 4 | A main widget with 1–3 small ones stacked beside |
| `halves` | 6 + 6 | Two medium widgets |
| `thirds` | 4 + 4 + 4 | Three small widgets |
| `collection` | N equal | Several of one widget |

Rows always reach the right edge. The packer keeps your order and decides who shares a row:
collections and full-only widgets get their own row; a main widget takes the next small ones (up
to 3) as its rail, or earlier small ones on the left; three small make thirds, two medium make
halves; a leftover joins the previous row if it fits, else gets a full row.

Sizes come from `layout.sizes` in `registry.ts`, preferred first: `full` 12, `main` 8, `half` 6,
`side` 4. An item can override with `sizes`. Collections pick the column count with the fewest
empty slots up to `maxCols` (5 cards → 3 + 2).

## 4. Edges line up

Cells stretch to the tallest in the row; in a rail the last widget grows. A stretched card keeps
content at the top and its footer (`data-rm-foot`) at the bottom.

## 5. One surface per cell

`layout.surface`: `card` (the widget is a card), `panel` (bare; the cell adds the card surface),
`own` (its own structure, on the page), `overlay` (outside the flow). Never a card in a card.

## 6. Inside a card

- Padding `--rm-card-pad` (0 only for edge-to-edge content like the timeline).
- Head: optional eyebrow, then `h3` at `--rm-text-lg`; meta on the right. Only section `h2`s are bigger.
- Spacing by `gap` (`--rm-space-4`), not margins.
- The main action is last, left-aligned, ≥ 44px, marked `data-rm-foot`.
- Numbers use `.rm-num`. Badges, bars and checkboxes come from `base.css`.

## 7. Narrow widths

Rows are containers. Under 900px: thirds → 2 + 1, the rail moves below the main widget,
collections → 2 columns. Under 640px: one column, in written order.

## 8. Adding a widget

1. Add its `layout` to `registry.ts` (check `side` at about 370px).
2. Root it on `.rm-card` or leave it bare; no outer margins.
3. Follow section 6.
4. Add it to `allWidgets` and to `demo` in `src/lib/demoPage.ts`; the lab then includes it.
