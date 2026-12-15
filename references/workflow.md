# Astro and Claude artifacts

## Astro

Run `project <dir> <folder> --hosting none`, or `github-pages`, `netlify` or `vercel` if requested. Add `--kit local` for unpublished kit changes. Then run `npm install` and `npm run build` in `<dir>`.

## Publishing an artifact

Without publishing tools offer HTML or Astro instead. Otherwise follow [Deliver](../SKILL.md#deliver) with `page <folder>`, publish roadmap.html as index.html under the roadmap title and declare `db` with rules `[{"path":"","read":"view","write":"admin"}]` for progress sync. Republish to the same slug.
