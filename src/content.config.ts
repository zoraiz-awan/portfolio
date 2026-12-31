import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Schemas catch a typo'd frontmatter field at build time instead of
// silently publishing a broken post, which matters when publishing
// is just "commit a Markdown file".
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    draft: z.boolean().default(false),
    // pinned: true puts the post in homepage Writing. Default off,
    // so a new post never lands on the homepage by accident.
    pinned: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    stack: z.string(),
    order: z.number(),
    // pinned: true puts the project on the homepage. The full list
    // always lives at /projects/ either way.
    pinned: z.boolean().default(false),
    // Optional docs meta rows. Only set when true for that project;
    // the detail page omits rows that are not set.
    role: z.string().optional(),
    users: z.string().optional(),
    link: z.string().url().optional(),
    linkLabel: z.string().optional(),
  }),
});

export const collections = { blog, projects };
