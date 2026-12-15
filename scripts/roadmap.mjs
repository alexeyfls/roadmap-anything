#!/usr/bin/env node
// The roadmap-anything CLI. A roadmap lives in a folder: brief.json, optional draft.json (compact source)
// and roadmap.json (the plan). Every command takes that folder (or a file inside it).
//
//   node roadmap.mjs check   <folder> [--keep-months] [--quiet]
//   node roadmap.mjs page    <folder> [--out <file.html>]
//   node roadmap.mjs project <project dir> [<folder> ...] [--hosting github-pages|netlify|vercel|none] [--kit <npm spec>|local]
//
// check    Checks brief.json against its schema. With a roadmap.json, also checks the roadmap
//          (schema, references between ids) and that it agrees with the brief, then plans every
//          phase's months and the weekly rhythm and writes them back to roadmap.json.
//          --keep-months keeps months already set instead of planning them again.
// page     check, then builds one self-contained HTML page (default <folder>/roadmap.html).
// project  check every folder, then creates or updates an Astro project that shows them. With no
//          folders it only updates the project's kit dependency. --kit local packs this skill's
//          kit into the project's vendor/ (for kit changes that are not on npm yet).
//
// Exit 1 on any error; a failed check writes nothing. Needs python3 (3.9+) and Node 20+.
import { spawnSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createProject, HOSTING, slugOf } from './project.mjs';

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const KIT = join(SKILL, 'ui-kit');
const USAGE = `usage:
  roadmap.mjs compile <folder> [--batch] [--quiet] [--keep-months]
  roadmap.mjs inspect <folder> [--phase ID | --topic ID | --week | --resources | --registry]
  roadmap.mjs verify  <folder> [--confirm HASH ... | --refresh]
  roadmap.mjs check   <folder> [--keep-months] [--quiet]
  roadmap.mjs page    <folder> [--out <file.html>]
  roadmap.mjs project <project dir> [<folder> ...] [--hosting ${HOSTING.join('|')}] [--kit <spec>|local]`;

class Failure extends Error {}
const fail = (msg) => {
  throw new Failure(msg);
};
const show = (p) => {
  const r = relative(process.cwd(), p);
  return r.startsWith('..') ? p : r || '.';
};

/** Run a command with its output shown; returns true when it exits 0. */
function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { stdio: 'inherit', ...opts });
  if (r.error) fail(`cannot run ${cmd}: ${r.error.message}`);
  return r.status === 0;
}

/** A roadmap folder from a folder or a file path inside it. */
function folderOf(arg) {
  if (!arg) fail(USAGE);
  const p = resolve(arg);
  if (!existsSync(p)) fail(`no such folder: ${arg}`);
  const dir = statSync(p).isDirectory() ? p : dirname(p);
  const brief = join(dir, 'brief.json'),
    roadmap = join(dir, 'roadmap.json');
  const draft = existsSync(join(dir, 'draft.json'));
  if (!draft && !existsSync(brief) && !existsSync(roadmap))
    fail(`${show(dir)} has no brief.json or roadmap.json`);
  return {
    dir,
    draft,
    brief: existsSync(brief) ? brief : null,
    roadmap: existsSync(roadmap) ? roadmap : null,
  };
}

function check(arg, { keepMonths = false, quiet = false, summary = true } = {}) {
  const f = folderOf(arg);
  const py = (script, ...a) => run('python3', [join(SKILL, 'scripts', script), ...a]);
  if (f.draft) {
    const opts = quiet ? ['--quiet'] : [];
    if (!summary) opts.push('--no-summary');
    if (keepMonths) opts.push('--keep-months');
    if (!py('compile_roadmap.py', 'compile', f.dir, ...opts)) process.exit(1);
    return folderOf(f.dir);
  }
  if (!f.roadmap) {
    if (!py('schema_check.py', f.brief, '--schema', 'brief', ...(quiet ? ['--quiet'] : [])))
      fail('the brief does not pass the check');
    return f;
  }
  const args = [f.roadmap, '--emit-json', f.roadmap];
  if (f.brief) args.push('--brief', f.brief);
  if (!keepMonths) args.push('--replan');
  if (quiet) args.push('--quiet');
  if (!summary) args.push('--no-summary');
  if (!py('build_roadmap.py', ...args)) fail(`${show(f.dir)} does not pass the check; nothing was written`);
  if (!f.brief && !quiet)
    console.warn(`warning: ${show(f.dir)} has no brief.json, so the roadmap was not checked against one`);
  return f;
}

function page(arg, { out } = {}) {
  const f = check(arg, { summary: false });
  if (!f.roadmap) fail(`${show(f.dir)} has no roadmap.json yet`);
  if (!existsSync(join(KIT, 'node_modules'))) {
    console.log('installing the ui-kit (once)…');
    if (!run('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: KIT }))
      fail('npm install in ui-kit/ failed');
  }
  const file = resolve(out ?? join(f.dir, 'roadmap.html'));
  if (!run('node', ['scripts/build-page.mjs', f.roadmap, file], { cwd: KIT })) fail('the page build failed');
}

function project(dirArg, folderArgs, { hosting = 'github-pages', kit } = {}) {
  if (!dirArg) fail(USAGE);
  if (!HOSTING.includes(hosting)) fail(`--hosting must be one of ${HOSTING.join(', ')}`);
  const dir = resolve(dirArg);
  if (!folderArgs.length && !existsSync(join(dir, 'roadmaps'))) fail('give at least one roadmap folder');
  // check them all before the project is touched
  const folders = folderArgs.map((a) => check(a, { summary: false }));
  for (const f of folders) {
    if (!f.roadmap) fail(`${show(f.dir)} has no roadmap.json yet`);
    if (!slugOf(basename(f.dir))) fail(`cannot make a URL name from the folder name ${basename(f.dir)}`);
  }
  const r = createProject({ dir, folders: folders.map((f) => f.dir), hosting, kit, kitDir: KIT });
  console.log(
    `${show(dir)}: ${r.roadmaps.length} roadmap${r.roadmaps.length === 1 ? '' : 's'} (${r.roadmaps.join(', ')}), roadmap-ui-kit ${r.version} (${r.spec}), hosting ${hosting}`,
  );
  console.log('next: npm install && npm run build, then npm run dev');
}

/** Split argv into positional arguments and --name value options. */
function parse(argv, flags = []) {
  const pos = [],
    opt = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) {
      pos.push(a);
      continue;
    }
    const name = a.slice(2).replace(/-(\w)/g, (_, c) => c.toUpperCase());
    if (flags.includes(a)) opt[name] = true;
    else if (argv[i + 1] === undefined) fail(`${a} needs a value`);
    else opt[name] = argv[++i];
  }
  return { pos, opt };
}

try {
  const [cmd, ...rest] = process.argv.slice(2);
  if (['compile', 'inspect', 'verify'].includes(cmd)) {
    if (!run('python3', [join(SKILL, 'scripts', 'compile_roadmap.py'), cmd, ...rest])) process.exit(1);
  } else if (cmd === 'check') {
    const { pos, opt } = parse(rest, ['--keep-months', '--quiet']);
    check(pos[0], opt);
  } else if (cmd === 'page') {
    const { pos, opt } = parse(rest);
    page(pos[0], opt);
  } else if (cmd === 'project') {
    const { pos, opt } = parse(rest);
    project(pos[0], pos.slice(1), opt);
  } else fail(USAGE);
} catch (e) {
  if (!(e instanceof Failure)) throw e;
  console.error(e.message.startsWith('usage') ? e.message : `error: ${e.message}`);
  process.exit(1);
}
