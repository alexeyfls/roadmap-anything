// Turn one built page into a single self-contained HTML file: stylesheets, module scripts and
// fonts inlined. Only the latin subset of the faces the page's theme uses is kept (the rest is
// dropped from the CSS; other scripts fall back to system fonts), so the file stays small. Usage: node scripts/inline.mjs dist/roadmap/index.html out.html
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { build } from 'rolldown';

const [src, out] = process.argv.slice(2);
if (!src || !out) {
  console.error('usage: inline.mjs <dist page> <out file>');
  process.exit(1);
}
const dist = 'dist';
const file = (href) => join(dist, href.replace(/^\//, ''));

let html = readFileSync(src, 'utf8');
const usesNunito = /data-rm-(theme="playful"|font="nunito")/.test(html);
const fonts = (css) =>
  css.replace(/\/\*[^*]*\*\/\s*@font-face\s*{[^}]*}|@font-face\s*{[^}]*}/g, (block) => {
    const m = block.match(/url\(([^)]+\.woff2)\)/);
    if (!m) return block;
    const name = m[1].replace(/["']/g, '');
    if (!/-latin-wght/.test(name) || (/nunito/i.test(name) && !usesNunito)) return '';
    const data = readFileSync(file(name)).toString('base64');
    return block.replace(/src:[^;]*;/, `src:url(data:font/woff2;base64,${data}) format("woff2");`);
  });

html = html.replace(
  /<link rel="stylesheet" href="([^"]+)"\s*\/?>/g,
  (_, href) => `<style>${fonts(readFileSync(file(href), 'utf8'))}</style>`,
);
html = html.replace(/<style>([\s\S]*?)<\/style>/g, (m, css) =>
  css.includes('@font-face') ? `<style>${fonts(css)}</style>` : m,
);
// bundle each entry with the chunks it imports (shared modules guard against running twice)
for (const [tag, href] of [...html.matchAll(/<script type="module" src="([^"]+)"><\/script>/g)]) {
  const res = await build({
    input: file(href),
    write: false,
    logLevel: 'silent',
    output: { format: 'esm', minify: true },
  });
  const js = res.output[0].code;
  html = html.replace(tag, () => `<script type="module">${js.replace(/<\/script/g, '<\\/script')}</script>`);
}
const left = html.match(/(?:href|src)="\/_astro\/[^"]+"/g);
if (left) throw new Error(`not inlined: ${left.join(', ')}`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
console.log(`${out}: ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
