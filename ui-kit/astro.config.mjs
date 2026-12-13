import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';

// src/pages/roadmap/ and lab/graph import 'rm:roadmap': the file in RM_ROADMAP (set by scripts/build-page.mjs),
// or the Japanese example for `npm run dev`.
const roadmap = process.env.RM_ROADMAP ?? fileURLToPath(new URL('./src/data/japanese-n4.json', import.meta.url));

export default defineConfig({
  site: 'https://roadmap-ui-kit.example',
  build: { inlineStylesheets: 'auto' },
  vite: { resolve: { alias: { 'rm:roadmap': roadmap } } },
});
