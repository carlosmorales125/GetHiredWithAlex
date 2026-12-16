/**
 * Blog posts: `site/src/content/blog/<code>/<slug>.md`, English first, translations under their
 * language's folder with the same slug (CLAUDE.md, "Writing blog posts"). `SITE_BLOG_DIR` points
 * the site at test posts.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '*/*.md', base: process.env.SITE_BLOG_DIR || './src/content/blog' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1).max(60),
        description: z.string().min(1).max(155),
        date: z.coerce.date(),
        updated: z.coerce.date().optional(),
        author: z.string().min(1),
        tags: z.array(z.string().min(1)).min(1).max(4),
        translationKey: z.string().regex(/^[a-z0-9-]+$/),
        // The English it was translated from: null for English posts.
        translatedFrom: z.object({ language: z.literal('en'), hash: z.string() }).nullable(),
        heroImage: image().optional(),
        heroAlt: z.string().min(1).optional(),
        draft: z.boolean().default(false),
      })
      .refine((post) => !post.heroImage || post.heroAlt, {
        message: 'heroAlt is required with heroImage',
        path: ['heroAlt'],
      }),
});

export const collections = { blog };
