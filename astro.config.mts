import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'
// @ts-check
import { defineConfig } from 'astro/config'
import { SITE_URL } from './src/consts.ts'
import { devSearchIndex } from './src/utils/devSearchIndex.ts'
import { getPostDates } from './src/utils/postDates.ts'

const postDates = getPostDates()

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,
  redirects: { '/about': '/' },
  compressHTML: true,
  prefetch: { prefetchAll: true },
  integrations: [
    mdx(),
    devSearchIndex(),
    sitemap({
      serialize: (item) => {
        const lastmod = postDates.get(new URL(item.url).pathname)
        return lastmod ? { ...item, lastmod } : item
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
})
