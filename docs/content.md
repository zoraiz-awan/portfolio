# Content guide

Publishing is committing a Markdown file. Frontmatter is
schema-validated, so a typo fails the build instead of shipping a
broken page.

## Add a project

1. Create `src/content/projects/<slug>.md`. The filename is the URL:
   `/projects/<slug>/`.
2. Frontmatter: `title`, `summary`, `stack`, `order` (position in
   lists), optional `pinned`, `role`, `users`, `link`, `linkLabel`.
   Only set `role`, `users`, and `link` when true for that project;
   the detail page omits rows that are not set.
3. Body: docs sections, for example Overview, Architecture, What I
   did, Design choices, Lessons learned. Headings feed the "On this
   page" rail automatically. Tables, lists, and code blocks are styled.
4. New projects get a generic line-diagram visual on `/projects/`.
   Add a slug-specific diagram in `src/components/ProjectVisual.astro`
   when the project earns one.

## Pin to the homepage

Homepage Projects and Writing show pinned items only. Set
`pinned: true` in frontmatter to show an item on the homepage,
`pinned: false` (the default) to keep it on its all list only.
Pinned items carry a Pinned label on `/projects/` and `/blog/`. CI
fails if an unpinned item leaks onto the homepage.

## Publish a blog post

1. Copy `src/content/blog/sample-draft.md` to
   `src/content/blog/<slug>.md`.
2. Fill in `title`, `description`, `pubDate`, set `draft: false`,
   set `pinned: true` only if it belongs on the homepage.
3. Commit and push. `/blog/`, RSS, and the sitemap update themselves.

## Copy rules

CI enforces them: no em dashes, no banned AI vocabulary, no filler
connectors. Write plain, specific, short. Real facts only; sample or
placeholder content must be marked as such and never published as fact.
