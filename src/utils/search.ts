type PagefindPage = { url: string; excerpt: string; content: string }
export type Pagefind = {
  search: (term: string) => Promise<{ results: { data: () => Promise<PagefindPage> }[] }>
}

export function normalizeQuery(text: string): string {
  return text.trim().toLowerCase()
}

function toWords(text: string): string[] {
  return (
    text
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? []
  )
}

// Prefixes ("mast" -> "mastodon") and inflections ("posting" -> "post",
// "generation" -> "generator") match, but short leftovers don't.
function isSimilar(term: string, word: string): boolean {
  let shared = 0
  while (shared < term.length && term[shared] === word[shared]) shared++
  return shared >= term.length * (shared === word.length ? 0.5 : 0.7)
}

// Pagefind shortens unknown terms until something matches, so "abcd" ends up
// matching "a". Only keep pages that really contain every search term.
function containsAllTerms(content: string, query: string): boolean {
  const terms = toWords(query)
  const words = [...new Set(toWords(content))]
  return terms.length > 0 && terms.every((term) => words.some((word) => isSimilar(term, word)))
}

/** Full-text matches for a query: post URL -> highlighted excerpt */
export async function searchFullText(
  pagefind: Pagefind,
  query: string,
): Promise<Map<string, string>> {
  const { results } = await pagefind.search(query)
  const pages = await Promise.all(results.map((result) => result.data()))
  return new Map(
    pages
      .filter((page) => containsAllTerms(page.content, query))
      .map((page) => [page.url, page.excerpt]),
  )
}

/** Whether a post is listed for a query. Title and description must be lowercase. */
export function matchesQuery(
  post: { url: string; title: string; description: string },
  query: string,
  fullText: Map<string, string>,
): boolean {
  return (
    !query ||
    post.title.includes(query) ||
    post.description.includes(query) ||
    fullText.has(post.url)
  )
}
