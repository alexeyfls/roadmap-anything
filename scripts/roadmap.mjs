#!/usr/bin/env node
// Python owns validation and scheduling. Node handles the two delivery formats.
import { spawnSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createProject, HOSTING, slugOf } from './project.mjs';

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const KIT = join(SKILL, 'ui-kit');
const USAGE = `usage:
  roadmap.mjs check   <folder> [--keep-months] [--quiet] [--batch]
  roadmap.mjs page    <folder> [--out <file.html>]
  roadmap.mjs project <project dir> [<folder> ...] [--hosting ${HOSTING.join('|')}] [--kit <spec>|local]
  roadmap.mjs inspect <folder> [--phase ID | --topic ID | --week | --resources | --registry]
  roadmap.mjs verify  <folder> [--confirm HASH ... | --refresh]
  roadmap.mjs compile <folder> [--batch] [--quiet] [--keep-months]`;

function fail(message) {
  console.error(message);
  process.exit(1);
}

function run(cmd, args, cwd) {
  const result = spawnSync(cmd, args, { cwd, stdio: 'inherit' });
  if (result.error) fail(`error: ${result.error.message}`);
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const python = (...args) => run('python3', [join(SKILL, 'scripts/compile_roadmap.py'), ...args]);

function checkedFolder(arg) {
  if (!arg) fail(USAGE);
  python('check', arg, '--no-summary');
  const dir = statSync(arg).isDirectory() ? resolve(arg) : dirname(resolve(arg));
  if (!existsSync(join(dir, 'roadmap.json'))) fail(`error: ${arg} has no roadmap.json yet`);
  return dir;
}

async function page(folder, out) {
  const dir = checkedFolder(folder);
  if (!existsSync(join(KIT, 'node_modules'))) {
    console.log('installing the ui-kit (once)…');
    run('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], KIT);
  }
  const { buildPage } = await import('../ui-kit/scripts/build-page.mjs');
  await buildPage(join(dir, 'roadmap.json'), resolve(out ?? join(dir, 'roadmap.html')));
}

function project([target, ...inputs], { hosting = 'github-pages', kit }) {
  if (!target) fail(USAGE);
  if (!HOSTING.includes(hosting)) fail(`error: --hosting must be one of ${HOSTING.join(', ')}`);
  const dir = resolve(target);
  if (!inputs.length && !existsSync(join(dir, 'roadmaps'))) fail('error: give at least one roadmap folder');
  const folders = inputs.map(checkedFolder);
  for (const folder of folders) {
    if (!slugOf(basename(folder))) fail(`error: cannot make a URL name from ${folder}`);
  }
  const r = createProject({ dir, folders, hosting, kit, kitDir: KIT });
  console.log(
    `${relative(process.cwd(), dir) || '.'}: ${r.roadmaps.length} roadmap${r.roadmaps.length === 1 ? '' : 's'} (${r.roadmaps.join(', ')}), roadmap-ui-kit ${r.version} (${r.spec}), hosting ${hosting}`,
  );
  console.log('next: npm install && npm run build, then npm run dev');
}

const [cmd, ...args] = process.argv.slice(2);
if (['check', 'compile', 'inspect', 'verify'].includes(cmd)) {
  python(cmd, ...args);
} else if (cmd === 'page' || cmd === 'project') {
  const string = { type: 'string' };
  try {
    const { positionals, values } = parseArgs({
      args,
      allowPositionals: true,
      options: cmd === 'page' ? { out: string } : { hosting: string, kit: string },
    });
    if (cmd === 'project') project(positionals, values);
    else if (positionals.length === 1) await page(positionals[0], values.out);
    else fail(USAGE);
  } catch (error) {
    fail(`error: ${error.message}`);
  }
} else fail(USAGE);
