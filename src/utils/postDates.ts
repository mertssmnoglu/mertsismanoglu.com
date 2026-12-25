import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const BLOG_DIR = 'src/content/blog'

/**
 * Maps post paths to the date they last changed, for the sitemap.
 * Reads the frontmatter directly: content collections are not available in the Astro config.
 */
export function getPostDates(): Map<string, string> {
  const dates = new Map<string, string>()
  for (const file of readdirSync(BLOG_DIR)) {
    if (!/\.mdx?$/.test(file)) continue
    const frontmatter = readFileSync(join(BLOG_DIR, file), 'utf-8').split(/^---$/m)[1] ?? ''
    const read = (key: string) =>
      frontmatter.match(new RegExp(`^${key}:\\s*['"]?([^'"\\n]+)`, 'm'))?.[1]
    const date = new Date(read('updatedDate') ?? read('pubDate') ?? '')
    if (!Number.isNaN(date.valueOf())) {
      dates.set(`/blog/${file.replace(/\.mdx?$/, '')}/`, date.toISOString())
    }
  }
  return dates
}
