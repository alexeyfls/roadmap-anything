// Build one roadmap JSON into a single self-contained page in the kit's design.
// Usage (from ui-kit/): node scripts/build-page.mjs <roadmap.json> <out.html>
// Runs `astro build` with RM_ROADMAP set (astro.config.mjs aliases it for src/pages/roadmap/), then inlines the page.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const [json, out] = process.argv.slice(2);
if (!json || !out) { console.error('usage: node scripts/build-page.mjs <roadmap.json> <out.html>'); process.exit(1); }
const file = resolve(json);
if (!existsSync(file)) { console.error(`error: no such file: ${file}`); process.exit(1); }
if (!existsSync('node_modules')) { console.error('error: run `npm install` in ui-kit/ first'); process.exit(1); }

const run = (cmd, args, env = {}) => {
  const r = spawnSync(cmd, args, { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, ...env } });
  if (r.status !== 0) { process.stdout.write(r.stdout ?? ''); process.exit(r.status ?? 1); }
  return String(r.stdout);
};
run('npx', ['astro', 'build'], { RM_ROADMAP: file });
process.stdout.write(run('node', ['scripts/inline.mjs', 'dist/roadmap/index.html', resolve(out)]));
