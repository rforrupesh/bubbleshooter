import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Posts live in src/content/blog/<lang>/<slug>.md. Same translationKey = same post in another language.
const blog = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/blog' }),
  schema: z.object({ translationKey: z.string(), title: z.string(), description: z.string(), date: z.coerce.date() }),
});

export const collections = { blog };
