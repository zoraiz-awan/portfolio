# zoraizawan.com

Personal portfolio and blog for Zoraiz Awan. Static site, Markdown content,
deployed on Cloudflare Pages.

Documentation: [docs/](docs/README.md) covers architecture, the content guide, and decisions.

## Run it

```sh
npm install
npm run dev      # local dev server
npm run build    # type-check (astro check) + production build into dist/
npm run preview  # preview the production build
```

## Publish a blog post

1. Copy `src/content/blog/sample-draft.md` to a new file, e.g.
   `src/content/blog/my-post.md`. The filename becomes the URL:
   `/blog/my-post/`.
2. Fill in `title`, `description`, `pubDate`, set `draft: false`, write.
3. Commit and push. Cloudflare Pages rebuilds and the post is live in
   about a minute. `/blog/`, RSS, and the sitemap update themselves
   from the files; homepage Writing shows pinned posts (below).

Projects work the same way in `src/content/projects/`: one Markdown file
per project, `order` controls position.

## Pin to the homepage

Homepage Projects and Writing show pinned items only. Set
`pinned: true` in a project or post frontmatter to show it on the
homepage, `pinned: false` (the default) to keep it on its all list
only: `/projects/` and `/blog/`, where pinned items carry a Pinned
label. Commit and push; CI fails if an unpinned item leaks onto the
homepage or a pinned one goes missing.

## Why this stack

**Astro over Next.js.** This site is content, not an app. Astro treats
Markdown collections as first-class with schema-validated frontmatter, and
ships almost no JavaScript: pages are static HTML, the signature intro is
one small script. Next.js would add a React runtime and server concepts
this site never uses. Plain HTML was the other option; it is simpler still,
but every blog post becomes manual copy-paste and the index/RSS/sitemap
would be maintained by hand.

**Cloudflare Pages over Vercel / GitHub Pages.** Free tier with unlimited
bandwidth, fast CDN, custom domain and HTTPS handled automatically, and
the domain itself is registered at Cloudflare so DNS connects itself.
Vercel's Hobby plan is personal/non-commercial only. GitHub Pages is
slower and more limited on headers/redirects. Security headers live in
`public/_headers`, which Cloudflare applies to every response.

**Markdown over a headless CMS.** Files in git are the CMS: free, no login
surface to attack, full history, publish by pushing. A headless CMS
(Sanity, Contentful, Decap) adds an account and maintenance for editing
that mostly happens through an AI assistant anyway. Decap CMS can be
added later on top of the same files if a browser editor is ever wanted.

**Plain CSS over Tailwind.** The design is a narrow column, two palettes,
and hairlines. Design tokens in `src/styles/global.css` cover it; Tailwind
would add a build dependency and utility-class noise for no gain at this
size.

**TypeScript strict + content schemas.** A typo in frontmatter fails the
build instead of publishing a broken page.

## Design notes

- Narrow ~640px column on desktop and mobile, thin elegant sans, generous
  whitespace. Headings are black/near-white; grey is only for dates,
  descriptions, and labels.
- Light `#f5f5f4`, dark `#111111`. Follows the system setting; the footer
  Theme toggle overrides and is remembered.
- Signature intro: Allura script written letter by letter in ink blue,
  dissolving into a fog lift as the page sharpens. Plays once per visitor
  (localStorage), tap/scroll/key skips instantly, reduced-motion skips it,
  footer "Replay intro" (or pressing R) runs it again. The intro exists to
  be remembered, not to make anyone wait twice.

## Deploy flow

GitHub repo -> Cloudflare Pages (connected once in the dashboard, build
command `npm run build`, output `dist`) -> every push to `main` deploys,
pull requests get preview URLs. Custom domain `zoraizawan.com`, HTTPS
forced by Cloudflare, `www` redirected to the apex in Cloudflare settings.
CI (`.github/workflows/ci.yml`) runs on every push, zero extra
dependencies: copy rules lint (no em dash, banned AI vocabulary, filler,
`scripts/ci-checks.mjs rules`), ESLint, type-check, build, then dist checks
(internal/external links, broken images, basic HTML/a11y/SEO, bundle
budget) and 390px/1440px screenshots kept as a 7-day artifact. Full
Lighthouse and Playwright were skipped on purpose: heavy downloads and
slow runs for a static site this small, the budget and HTML checks cover
the same failure modes. LinkedIn returns 999 to bots, treated as
reachable with a warning, not a failure. Dependabot opens weekly
dependency updates.

## Decision log

- 2026-12-29: Domain `zoraizawan.com` bought at Cloudflare Registrar.
  Auto-renew intentionally left off by owner; expires 2027-12-29, renew
  before then.
- 2026-12-29: No CMS, no analytics cookies, no contact form. Email link
  only, so there is no form data to protect.
- 2026-12-29: Projects before Writing on the homepage: proof first, depth
  second. Revisit if writing becomes the main draw.
