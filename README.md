# roadmap-anything

Turn a learning goal into weekly sessions, recall questions and progress checks. Copy this repo to `~/.claude/skills/roadmap-anything/` or upload it as a ZIP without node_modules.

> I know kana. Help me prepare for JLPT N4 in seven hours a week. Keep weekdays short.

Claude returns an offline HTML page by default, or on request a chat outline, scheduled JSON, an Astro site or a [synced Claude artifact](references/workflow.md#publishing-an-artifact). For changes, provide the original plan folder. Browser progress moves through **Your data**.

## CLI

Checks need Python 3.9+ and Node 20+; builds need Node 22.23.4+ and npm 9.6.5+. Try the one-hour example from the repo root:

```sh
mkdir -p roadmaps/demo
cp references/basic.json roadmaps/demo/roadmap.json
node scripts/roadmap.mjs page roadmaps/demo
```

Open `roadmaps/demo/roadmap.html`; the first build installs kit dependencies. Edit [roadmap.json](references/schema.md) and rebuild. Every [export](SKILL.md#deliver) validates and schedules the source; `--out` sets a custom page path.

- [Updates and forecasts](references/updates.md): inspect, adjust, replan and [legacy migration](references/draft.md).
- [Astro projects](references/workflow.md#astro): a destination, then one or more plan folders. Hosting defaults to GitHub Pages.
- `verify <folder>` lists pending links without visiting them. Confirmations last 30 days; `--refresh` lists all.

## Development

The CLI cannot restrict agent tools. For enforced JSON-only authoring, use schema-constrained output and let a trusted runner control paths and commands.

Run `npm install` and `npm install --prefix ui-kit`. `npm test` runs CLI tests, `npm run check` runs everything and `npm run format` runs Prettier and Ruff (via uvx). New fields need the schema, both checkers and [types](ui-kit/src/lib/roadmap.ts).

For browser tests build a page from [Japanese N4](examples/japanese-n4/) and pass its HTML path to `node tools/test-today.mjs`, `snapshot.mjs` or `perf.mjs` in [tools](tools/). `CHROME_PATH` overrides system Chrome.

[Skill](SKILL.md) · [Authoring](references/authoring.md) · [UI kit](ui-kit/README.md)
