# roadmap-anything

Turn a learning goal into weekly sessions, recall questions and progress checks. Copy this repo to `~/.claude/skills/roadmap-anything/` or upload a ZIP without node_modules.

> I know kana. Help me prepare for JLPT N4 in seven hours a week. Keep weekdays short.

Claude returns an offline HTML page by default. Ask for a chat outline, scheduled JSON, Astro site or [synced Claude artifact](references/workflow.md#publishing-an-artifact). For changes, provide the original plan folder. Transfer browser progress through **Your data**.

## CLI

Checks require Python 3.9+ and Node 20+. Builds need Node 22.23.4+ and npm 9.6.5+. From the repo root, try the one-hour example.

```sh
mkdir -p roadmaps/demo
cp references/basic.json roadmaps/demo/roadmap.json
node scripts/roadmap.mjs page roadmaps/demo
```

Open `roadmaps/demo/roadmap.html`. The first build installs kit dependencies. Edit [roadmap.json](references/schema.md) and rebuild. Each [export](SKILL.md#deliver) validates and schedules the source. Use `--out` for a custom page path.

- [Updates and forecasts](references/updates.md) cover inspect, adjust, replan and [legacy migration](references/draft.md).
- [Astro projects](references/workflow.md#astro) take a destination then one or more plan folders. Hosting defaults to GitHub Pages.
- `verify <folder>` lists pending links without visiting them. Confirmations expire after 30 days. Use `--refresh` to list all.

## Development

For enforced JSON-only authoring, restrict the model to schema-constrained output. A trusted runner should control paths and commands. The CLI cannot restrict agent tools.

Run `npm install` and `npm install --prefix ui-kit`. Use `npm test` for CLI tests, `npm run check` for all checks and `npm run format` for Prettier and Ruff (via uvx). For new fields update the schema, both checkers and [types](ui-kit/src/lib/roadmap.ts).

Build a page from [Japanese N4](examples/japanese-n4/) for browser tests. Pass its HTML path to `node tools/test-today.mjs`, `snapshot.mjs` or `perf.mjs` in [tools](tools/). Set `CHROME_PATH` to override system Chrome.

[Skill](SKILL.md) · [Authoring](references/authoring.md) · [UI kit](ui-kit/README.md)
