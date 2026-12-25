import rss from '@astrojs/rss'
import type { APIContext } from 'astro'
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '../consts'
import { getPosts } from '../utils/posts'

export async function GET(context: APIContext) {
  const posts = await getPosts()
  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: context.site ?? SITE_URL,
    customData: '<language>en</language>',
    items: posts.map(({ id, data }) => ({
      title: data.title,
      description: data.description,
      pubDate: data.pubDate,
      categories: data.categories,
      link: `/blog/${id}/`,
    })),
  })
}
