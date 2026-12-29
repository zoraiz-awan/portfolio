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
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    stack: z.string(),
    order: z.number(),
    link: z.string().url().optional(),
    linkLabel: z.string().optional(),
  }),
});

export const collections = { blog, projects };
