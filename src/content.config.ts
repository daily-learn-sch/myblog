import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const tutorials = defineCollection({
  loader: glob({
    pattern: ['*.md', '!index.md'],
    base: './docs/tutorials',
  }),
  schema: z.object({
    title: z.string(),
    shortTitle: z.string().optional(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    category: z.enum([
      'Claude & AI 实战',
      '网络与代理基建',
      '本地 AI 与效率',
      '全栈与自动化',
    ]),
    series: z.string(),
    seriesOrder: z.number().int().positive().default(1),
    tags: z.array(z.string()).default([]),
    difficulty: z.string().default('实战教程'),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { tutorials };
