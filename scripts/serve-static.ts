// Serves the build with on-the-fly brotli, its `_headers` and its 404 page, approximating the
// Cloudflare edge so the browser tests and Lighthouse CI see what visitors get. Not used in production.
// It reads the subset of `_headers` this project uses: exact paths and trailing `*` patterns, one rule
// per path. Cloudflare also joins repeated headers, allows comments and `!` removals, and does not
// serve `_headers` itself; add those here before relying on them.
import { readFileSync, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { brotliCompressSync, constants } from 'node:zlib'

const root = join(process.cwd(), 'dist')
const port = Number(process.env.PORT ?? 4173)

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
}
const compressible = new Set(['.html', '.js', '.css', '.txt', '.xml'])

function parseHeaders(path: string): Record<string, string> {
  const rules = new Map<string, Record<string, string>>()
  let current = ''
  const file = join(root, '_headers')
  for (const line of existsSync(file) ? readFileSync(file, 'utf8').split('\n') : []) {
    if (line.startsWith('/')) {
      current = line.trim()
      rules.set(current, {})
    } else if (line.trim() && current) {
      const [name, ...value] = line.trim().split(': ')
      const headers = rules.get(current)
      if (name !== undefined && name !== '' && headers) {
        headers[name] = value.join(': ')
      }
    }
  }
  const matched: Record<string, string> = { ...rules.get('/*') }
  for (const [pattern, headers] of rules) {
    if (pattern !== '/*' && path.startsWith(pattern.replace('*', ''))) {
      Object.assign(matched, headers)
    }
  }
  return matched
}

const cache = new Map<string, Buffer>()

// Cloudflare rejects analytics from localhost, and the logged error would fail Lighthouse for a
// problem visitors never see. Without the token the script finds nothing to load.
const ANALYTICS_TOKEN = / data-analytics-token="[^"]*"/gu
// Lets the browser tests see the page with its token, as visitors get it.
const keepAnalytics = process.env.KEEP_ANALYTICS !== undefined

createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost')
  let file = normalize(join(root, url.pathname))
  if (!file.startsWith(root)) {
    response.writeHead(403).end()
    return
  }
  if (existsSync(file) && statSync(file).isDirectory()) {
    file = join(file, 'index.html')
  }
  let status = 200
  if (!existsSync(file)) {
    status = 404
    file = join(root, '404.html')
    if (!existsSync(file)) {
      response.writeHead(404).end('Not found')
      return
    }
  }

  const extension = extname(file)
  let body: Buffer = readFileSync(file)
  if (extension === '.html' && !keepAnalytics) {
    body = Buffer.from(body.toString().replaceAll(ANALYTICS_TOKEN, ''))
  }
  const headers: Record<string, string> = {
    'content-type': types[extension] ?? 'application/octet-stream',
    ...parseHeaders(url.pathname),
  }
  if (compressible.has(extension) && String(request.headers['accept-encoding']).includes('br')) {
    body =
      cache.get(file) ??
      brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } })
    cache.set(file, body)
    headers['content-encoding'] = 'br'
    headers.vary = 'Accept-Encoding'
  }
  response.writeHead(status, headers).end(body)
}).listen(port, () => {
  console.log(`Serving static assets on http://localhost:${port}`)
})
