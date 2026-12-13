// Build one roadmap JSON into a single self-contained page in the kit's design.
// Usage (from ui-kit/): node scripts/build-page.mjs <roadmap.json> <out.html>
// 1. Checks the file with ../scripts/build_roadmap.py: the strict schema
//    (../references/roadmap.schema.json) and the cross-reference rules, and, when a brief.json sits
//    next to it, that brief and that the roadmap agrees with it. Any error stops the build.
// 2. Builds from the checked copy, which has every phase's months and the weekly rhythm filled in.
// 3. Runs `astro build` with RM_ROADMAP set (astro.config.mjs aliases it for src/pages/roadmap/),
//    then inlines the page.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [json, out] = process.argv.slice(2);
if (!json || !out) {
  console.error('usage: node scripts/build-page.mjs <roadmap.json> <out.html>');
  process.exit(1);
}
const file = resolve(json);
if (!existsSync(file)) {
  console.error(`error: no such file: ${file}`);
  process.exit(1);
}
if (!existsSync('node_modules')) {
  console.error('error: run `npm install` in ui-kit/ first');
  process.exit(1);
}
const checker = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'scripts', 'build_roadmap.py');

const run = (cmd, args, env = {}, quiet = true) => {
  const r = spawnSync(cmd, args, {
    stdio: ['ignore', quiet ? 'pipe' : 'inherit', 'inherit'],
    env: { ...process.env, ...env },
  });
  if (r.error) {
    console.error(`error: cannot run ${cmd}: ${r.error.message}`);
    process.exit(1);
  }
  if (r.status !== 0) {
    if (r.stdout) process.stdout.write(r.stdout);
    return null;
  }
  return String(r.stdout ?? '');
};

const tmp = mkdtempSync(join(tmpdir(), 'roadmap-'));
const build = () => {
  const checked = join(tmp, 'roadmap.json');
  const brief = join(dirname(file), 'brief.json');
  const extra = existsSync(brief) ? ['--brief', brief] : [];
  if (run('python3', [checker, file, '--emit-json', checked, '--quiet', ...extra]) === null) {
    console.error('error: the roadmap does not pass the check above; nothing was built.');
    return 1;
  }
  if (run('npx', ['astro', 'build'], { RM_ROADMAP: checked }) === null) return 1;
  const done = run('node', ['scripts/inline.mjs', 'dist/roadmap/index.html', resolve(out)]);
  if (done === null) return 1;
  process.stdout.write(done);
  return 0;
};
try {
  process.exitCode = build();
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
