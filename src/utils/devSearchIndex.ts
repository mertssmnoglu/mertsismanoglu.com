import { readFile } from 'node:fs/promises'
import type { AstroIntegration } from 'astro'

const CONTENT_TYPES: Record<string, string> = {
  js: 'text/javascript',
  json: 'application/json',
  css: 'text/css',
}

/**
 * Serves the search index of the last `pnpm build` in `pnpm dev`, where Pagefind doesn't run.
 * Posts changed since then are searchable by their new text only after another build.
 */
export function devSearchIndex(): AstroIntegration {
  let outDir: URL
  return {
    name: 'dev-search-index',
    hooks: {
      'astro:config:done': ({ config }) => {
        outDir = config.outDir
      },
      'astro:server:setup': ({ server, logger }) => {
        server.middlewares.use(async (req, res, next) => {
          const file = req.url?.match(/^\/pagefind\/((?:[\w-]+\/)?[\w.-]+)(?:\?|$)/)?.[1]
          if (!file) return next()
          try {
            const body = await readFile(new URL(`pagefind/${file}`, outDir))
            const extension = file.split('.').pop() ?? ''
            res.setHeader('Content-Type', CONTENT_TYPES[extension] ?? 'application/octet-stream')
            res.setHeader('Cache-Control', 'no-store')
            res.end(body)
          } catch {
            if (file === 'pagefind.js')
              logger.warn('No search index. Run `pnpm build` once to search inside posts.')
            next()
          }
        })
      },
    },
  }
}
