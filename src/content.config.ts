import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const blog = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      // Transform string to Date object
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      // Path relative to the post. Without it, a social card is generated at build time.
      heroImage: image().optional(),
      heroImageAlt: z.string().optional(),
      // Drafts are visible in `pnpm dev` only
      draft: z.boolean().default(false),
      license: z.string().optional(),
      categories: z.array(z.string()).optional(),
    }),
})

export const collections = { blog }
