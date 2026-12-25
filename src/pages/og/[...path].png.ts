import type { APIContext, InferGetStaticPropsType } from 'astro'
import { SITE_DESCRIPTION, SITE_TITLE } from '../../consts'
import { renderOgImage } from '../../utils/ogImage'
import { getPosts } from '../../utils/posts'

export async function getStaticPaths() {
  const posts = await getPosts()
  return [
    { params: { path: 'site' }, props: { title: SITE_TITLE, description: SITE_DESCRIPTION } },
    // Posts with their own hero image use that instead
    ...posts
      .filter((post) => !post.data.heroImage)
      .map((post) => ({
        params: { path: `blog/${post.id}` },
        props: { title: post.data.title, description: post.data.description },
      })),
  ]
}

type Props = InferGetStaticPropsType<typeof getStaticPaths>

export async function GET({ props }: APIContext<Props>) {
  const png = await renderOgImage(props.title, props.description)
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } })
}
