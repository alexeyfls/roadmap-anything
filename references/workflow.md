# Astro and Claude artifacts

## Astro

Run `project <dir> <folder> --hosting none`. Replace `none` with `github-pages`, `netlify` or `vercel` as requested. Add `--kit local` for unpublished changes. Run `npm install` and `npm run build` in the project.

## Publishing an artifact

Without publishing tools, offer HTML or Astro. Otherwise run `page <folder>` and review the [delivery checks](../SKILL.md#deliver) before publishing.

Publish roadmap.html as index.html with the roadmap title. Declare `db` with rules `[{"path":"","read":"view","write":"admin"}]` for progress sync. Republish to the same slug.
