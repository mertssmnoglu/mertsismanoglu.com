// Blog search tests. Run with `pnpm test`, which builds the site first and
// searches the real posts.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { matchesQuery, normalizeQuery, searchFullText } from '../src/utils/search.ts'

// Post file names in src/content/blog, without .md
const ALT_TEXT = 'alternative-text-generator-system-prompt'
const CROSSPOST = 'crossposting-on-social-media-with-crosspost'

// Edit here: 'search query': [posts that must be listed, in any order]
// An empty list means "No posts found."
const cases = {
  // Words and phrases inside a post
  'image of': [ALT_TEXT],
  'photo of': [ALT_TEXT],
  accessibility: [ALT_TEXT],
  crossposting: [CROSSPOST],
  'social media': [ALT_TEXT, CROSSPOST],

  // Half-typed words
  mast: [CROSSPOST],
  'image o': [ALT_TEXT],

  // Other forms of a word
  posting: [CROSSPOST],
  generation: [ALT_TEXT],

  // Upper case and extra spaces
  '  MASTODON ': [CROSSPOST],

  // No results
  abccddddddddaadsadadadsadawadawdadwad: [],
  automating: [],
  socal: [],
  'bluesky zzzz': [],
}

// ---------------------------------------------------------------------------

const dist = new URL('../dist/', import.meta.url)

const decode = (text) =>
  text
    .replaceAll('&quot;', '"')
    .replaceAll('&#34;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&#38;', '&')
    .replaceAll('&amp;', '&')

async function loadPosts() {
  const html = await readFile(new URL('blog/index.html', dist), 'utf8')
  return [...html.matchAll(/<li\b[^>]*\bdata-url="[^>]*>/g)].map(([tag]) => {
    const attribute = (name) => decode(tag.match(new RegExp(`data-${name}="([^"]*)"`))?.[1] ?? '')
    return {
      url: attribute('url'),
      title: attribute('title'),
      description: attribute('description'),
    }
  })
}

// Pagefind is made for browsers: give it the few globals it needs and let it
// read the index from disk.
async function loadPagefind() {
  globalThis.window = globalThis
  globalThis.location = { href: 'http://localhost/', origin: 'http://localhost' }
  globalThis.document = {
    querySelector: () => ({ getAttribute: () => 'en' }),
    currentScript: null,
  }
  globalThis.fetch = async (url) =>
    new Response(
      await readFile(
        String(url)
          .replace(/^file:\/\//, '')
          .replace(/\?.*$/, ''),
      ),
    )

  const directory = new URL('pagefind/', dist)
  const pagefind = await import(new URL('pagefind.js', directory).href)
  await pagefind.options({ basePath: fileURLToPath(directory), baseUrl: '/' })
  await pagefind.init()
  return pagefind
}

const posts = await loadPosts()
const pagefind = await loadPagefind()

test('every expected post exists', () => {
  const urls = posts.map((post) => post.url)
  for (const slug of new Set(Object.values(cases).flat())) {
    assert.ok(urls.includes(`/blog/${slug}/`), `No published post named "${slug}"`)
  }
})

for (const [input, expected] of Object.entries(cases)) {
  test(`"${input}" lists ${expected.length} post(s)`, async () => {
    const query = normalizeQuery(input)
    const fullText = await searchFullText(pagefind, query)
    const found = posts.filter((post) => matchesQuery(post, query, fullText))
    assert.deepEqual(found.map((post) => post.url.split('/')[2]).sort(), [...expected].sort())
  })
}
