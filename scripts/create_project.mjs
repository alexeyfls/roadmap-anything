#!/usr/bin/env node
// Create or update an Astro project for one or more roadmaps. The project depends on the
// roadmap-ui-kit package, so `npm install` / `npm update` brings the newest design and widgets.
//
//   node scripts/create_project.mjs <project dir> --roadmap <folder> [--roadmap <folder> ...]
//        [--hosting github-pages|netlify|vercel|none] [--kit <npm spec>|local]
//
// Each --roadmap folder holds roadmap.json and, usually, brief.json. Every roadmap is checked
// (schema, references and, with a brief, that the two agree) and planned (months pinned) by
// scripts/build_roadmap.py before it is copied to <project>/roadmaps/<folder name>/. Nothing is
// written when a check fails.
//
// --kit: the dependency spec for roadmap-ui-kit. Default: "^<version of this skill's ui-kit>" from
// npm. "local" packs this skill's ui-kit into <project>/vendor/ and depends on that file (to try
// kit changes before they are published); any other value is used as the spec as is.
// Running the script again on an existing project updates its roadmaps and the kit; files you
// added yourself (src/pages/, README notes) are left alone.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const KIT = join(SKILL, 'ui-kit');
const HOSTING = ['github-pages', 'netlify', 'vercel', 'none'];

const die = (m) => { console.error(`error: ${m}`); process.exit(1); };
const args = process.argv.slice(2);
const project = args[0] && !args[0].startsWith('--') ? resolve(args[0]) : die('usage: create_project.mjs <project dir> --roadmap <folder> [...] [--hosting ...] [--kit <spec>|local]');
const opt = (name) => { const out = []; args.forEach((a, i) => { if (a === `--${name}` && args[i + 1]) out.push(args[i + 1]); }); return out; };
const folders = opt('roadmap').map((f) => resolve(f));
const hosting = opt('hosting')[0] ?? 'github-pages';
if (!HOSTING.includes(hosting)) die(`--hosting must be one of ${HOSTING.join(', ')}`);
if (!folders.length && !existsSync(join(project, 'roadmaps'))) die('give at least one --roadmap <folder>');

const run = (cmd, a, cwd) => {
  const r = spawnSync(cmd, a, { cwd, encoding: 'utf8' });
  if (r.error) die(`cannot run ${cmd}: ${r.error.message}`);
  return r;
};

// 1. check and plan every roadmap into a staging folder; stop before touching the project on any error
const stage = mkdtempSync(join(tmpdir(), 'roadmap-project-'));
try {
  const names = [];
  for (const f of folders) {
    const name = basename(f).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
    if (!name) die(`cannot make a URL name from folder ${f}`);
    if (!existsSync(join(f, 'roadmap.json'))) die(`${f} has no roadmap.json`);
    const brief = join(f, 'brief.json');
    const out = join(stage, name);
    mkdirSync(out);
    const r = run('python3', [join(SKILL, 'scripts', 'build_roadmap.py'), join(f, 'roadmap.json'), '--quiet', '--emit-json', join(out, 'roadmap.json'), ...(existsSync(brief) ? ['--brief', brief] : [])]);
    process.stderr.write(r.stderr);
    if (r.status !== 0) die(`${name}: the roadmap does not pass the check; nothing was written`);
    if (existsSync(brief)) copyFileSync(brief, join(out, 'brief.json'));
    for (const file of ['roadmap.json', 'brief.json']) {
      const p = join(out, file);
      if (!existsSync(p)) continue;
      const d = JSON.parse(readFileSync(p, 'utf8'));
      d.$schema = `../../node_modules/roadmap-ui-kit/schema/${file.replace('.json', '')}.schema.json`;
      writeFileSync(p, JSON.stringify({ $schema: d.$schema, ...d }, null, 2) + '\n');
    }
    names.push(name);
  }

  // 2. the kit dependency
  mkdirSync(project, { recursive: true });
  const kitPkg = JSON.parse(readFileSync(join(KIT, 'package.json'), 'utf8'));
  let kitSpec = opt('kit')[0] ?? `^${kitPkg.version}`;
  const vendor = join(project, 'vendor');
  let tgz = null;
  if (kitSpec === 'local') {
    mkdirSync(vendor, { recursive: true });
    const r = run('npm', ['pack', '--silent', '--pack-destination', vendor], KIT);
    if (r.status !== 0) { process.stderr.write(r.stderr); die('npm pack of the ui-kit failed'); }
    tgz = r.stdout.trim().split('\n').pop();
    kitSpec = `file:vendor/${tgz}`;
  }
  // drop packed kits that are no longer used (also when a project moves from vendor/ to npm)
  if (existsSync(vendor)) {
    for (const old of readdirSync(vendor)) if (/^roadmap-ui-kit-.*\.tgz$/.test(old) && old !== tgz) rmSync(join(vendor, old));
    if (!readdirSync(vendor).length) rmSync(vendor, { recursive: true });
  }

  // 3. project files (package.json and astro.config.mjs are merged, not replaced)
  const pkgFile = join(project, 'package.json');
  const pkg = existsSync(pkgFile) ? JSON.parse(readFileSync(pkgFile, 'utf8')) : { name: basename(project).toLowerCase().replace(/[^a-z0-9-]+/g, '-'), private: true, type: 'module' };
  pkg.scripts = { dev: 'astro dev', check: 'roadmap-kit check', build: 'roadmap-kit check && astro build', preview: 'astro preview', ...pkg.scripts };
  pkg.dependencies = { ...pkg.dependencies, astro: kitPkg.peerDependencies.astro, 'roadmap-ui-kit': kitSpec };
  writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + '\n');

  const write = (rel, text, keep = true) => { const p = join(project, rel); if (keep && existsSync(p)) return; mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, text); };
  write('astro.config.mjs', `import { defineConfig } from 'astro/config';
import roadmapKit from 'roadmap-ui-kit';

// roadmapKit() turns every roadmaps/<name>/roadmap.json into a page, after checking it.
// BASE_PATH is set by the GitHub Pages workflow (the site lives at /<repository>/ there).
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  integrations: [roadmapKit()],
});
`);
  write('.gitignore', 'node_modules/\ndist/\n.astro/\n.DS_Store\n');
  write('src/pages/.gitkeep', '');
  if (hosting === 'github-pages') write('.github/workflows/deploy.yml', `# Builds the site and publishes it to GitHub Pages on every push to main.
# In the repository settings, set Pages > Source to "GitHub Actions".
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: withastro/action@v6
        env:
          BASE_PATH: /\${{ github.event.repository.name }}/
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v5
`);
  if (hosting === 'netlify') write('netlify.toml', '[build]\n  command = "npm run build"\n  publish = "dist"\n');
  if (hosting === 'vercel') write('vercel.json', JSON.stringify({ buildCommand: 'npm run build', outputDirectory: 'dist', framework: 'astro' }, null, 2) + '\n');

  // 4. roadmaps: replace the ones given, keep the others
  for (const n of names) {
    const dest = join(project, 'roadmaps', n);
    rmSync(dest, { recursive: true, force: true });
    mkdirSync(dest, { recursive: true });
    for (const f of readdirSync(join(stage, n))) copyFileSync(join(stage, n, f), join(dest, f));
  }
  const all = readdirSync(join(project, 'roadmaps'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
  write('README.md', readme(basename(project), all, hosting, kitSpec), false);

  console.log(`${relative(process.cwd(), project) || '.'}: ${all.length} roadmap${all.length === 1 ? '' : 's'} (${all.join(', ')}), roadmap-ui-kit ${kitPkg.version} (${kitSpec}), hosting ${hosting}`);
  console.log('next: npm install, then npm run dev');
} finally {
  rmSync(stage, { recursive: true, force: true });
}

function readme(name, roadmaps, hosting, spec) {
  const vendored = spec.startsWith('file:');
  return `# ${name}

${roadmaps.length === 1 ? 'A learning roadmap' : `${roadmaps.length} learning roadmaps`}, built with [roadmap-ui-kit](${vendored ? spec.replace('file:', './') : 'https://www.npmjs.com/package/roadmap-ui-kit'}).
This file is rewritten when the roadmap skill updates the project; keep your own notes in another file.

## Run it

\`\`\`
npm install
npm run dev        # http://localhost:4321
npm run build      # checks every roadmap, then builds the site into dist/
\`\`\`

## Roadmaps

${roadmaps.map((r) => `- \`roadmaps/${r}/\`: \`roadmap.json\` (the plan) and \`brief.json\` (what you asked for)`).join('\n')}

${roadmaps.length === 1 ? 'The roadmap is the start page.' : 'The start page lists them; each one is at `/<folder>/`.'}
Edit a roadmap with the roadmap skill ("add a topic", "I only have 4 hours now"): it keeps the brief and the
plan in step and checks both. If you edit the JSON by hand, run \`npm run check\`: it checks every file against
the schemas in \`node_modules/roadmap-ui-kit/schema/\` (your editor does too, through \`$schema\`).

Progress is saved in your browser, per roadmap.

## Update the design and get new widgets

${vendored ? `The kit is a file in \`vendor/\` (a version that is not on npm yet). Ask the roadmap skill to update the
project: it puts the newest kit there, or switches back to npm. Then run \`npm install\`.` : 'Run `npm update roadmap-ui-kit` for the newest version within `' + spec + '`, or `npm install roadmap-ui-kit@latest` to move to a new minor (0.x) or major version.'}

New widgets come with the kit. Use any of them in your own pages in \`src/pages/\`:

\`\`\`astro
---
import Base from 'roadmap-ui-kit/layouts/Base.astro';
import StatTile from 'roadmap-ui-kit/widgets/StatTile.astro';
---
<Base title="Notes" description="My notes"><StatTile label="Hours" value="42" /></Base>
\`\`\`

The catalogue of widgets, with their props, is in \`node_modules/roadmap-ui-kit/src/registry.ts\`.

## Hosting

${{
    'github-pages': 'Push to `main` on GitHub. In the repository settings, set Pages > Source to "GitHub Actions". `.github/workflows/deploy.yml` builds and publishes the site.',
    netlify: 'Connect the repository in Netlify. `netlify.toml` has the build settings.',
    vercel: 'Import the repository in Vercel. `vercel.json` has the build settings.',
    none: 'Run `npm run build` and serve `dist/` with any static host.',
  }[hosting]}
`;
}
