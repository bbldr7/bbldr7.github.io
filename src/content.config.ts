import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const postSchema = z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    publishAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
    category: z.string().default('Build Log'),
    series: z.string().trim().min(1).optional(),
    seriesOrder: z.number().int().positive().optional(),
    draft: z.boolean().default(true),
});

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: postSchema,
});

const localDrafts = defineCollection({
  loader: import.meta.env.DEV
    ? glob({ pattern: '**/*.md', base: './drafts' })
    : { name: 'local-drafts-disabled', load: async ({ store }) => { store.clear(); } },
  schema: postSchema,
});

export const collections = { posts, localDrafts };
