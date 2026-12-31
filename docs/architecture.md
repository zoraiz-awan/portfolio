# Architecture

Static site. No server, no database, no CMS. Markdown in git is the
content store, Astro renders it to HTML at build time, Cloudflare
Pages serves it.

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Astro, TypeScript strict | Content-first, schema-validated frontmatter, near-zero shipped JavaScript |
| Content | Markdown collections in `src/content/` | Free, full history, publish by pushing, no login surface |
| Styling | Plain CSS, tokens in `src/styles/global.css` | Two palettes and hairlines do not need a utility framework |
| Hosting | Cloudflare Pages | Free, fast CDN, domain and DNS in one place, preview URL per pull request |
| CI | GitHub Actions, zero extra dependencies | Gates sized to the failure modes of a static site |

Full reasoning for each choice is in the root README, "Why this stack".

## Layout

- `src/pages/`: home, `/projects/` editorial list, `/projects/[slug]/`
  docs-style detail, `/blog/` and `/blog/[slug]/`, RSS, 404
- `src/content/projects/`, `src/content/blog/`: one Markdown file per
  item, schemas in `src/content.config.ts`
- `src/components/`: signature intro, footer, site menu, project visuals
- `public/`: static assets, security headers (`_headers`), audio with
  its license note in `public/audio/LICENSE.txt`
- `scripts/ci-checks.mjs`: copy rules lint and built-output checks

## Design system

- Light `#f5f5f4`, dark `#111111`, follows system, footer toggle
  overrides and is remembered
- Black and white with greys, hairline borders, colour only for status
  or data, no gradients or decorative effects
- Sans only. Home is a narrow column; project detail pages use a docs
  layout (left rail on desktop, hamburger on mobile, contents rail)
- Signature intro plays once per visitor, skips on tap, scroll, or key,
  respects reduced motion. Replay in the footer plays a real pen
  recording trimmed to the writing duration

## Deploy

Push to `main` -> GitHub Actions CI -> Cloudflare Pages build
(`npm run build`, output `dist`) -> live at zoraizawan.com in about a
minute. Pull requests get preview URLs.

## Quality gates

CI runs on every push: copy rules (no em dash, banned vocabulary),
ESLint, type check, build, then dist checks for broken links and
images, HTML and accessibility basics, bundle budget, and pinned-item
integrity (unpinned items must not leak onto the homepage). Mobile
390px and desktop 1440px screenshots are kept as a 7-day artifact.
Dependabot opens weekly dependency updates.
