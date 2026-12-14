import { expect, test } from 'vite-plus/test'

import { buildHeadersFile, buildSecurityHeaders, withSecurityHeaders } from './headers'
import { extractInlineScriptHashes, extractInlineStyleHashes } from './inline-script-hashes'

test('security headers lock everything to self and allow Web Analytics only when enabled', () => {
  const off = buildSecurityHeaders({
    scriptHashes: ['sha256-abc='],
    styleHashes: [],
    analyticsEnabled: false,
  })
  const on = buildSecurityHeaders({
    scriptHashes: ['sha256-abc='],
    styleHashes: [],
    analyticsEnabled: true,
  })

  expect(off['Content-Security-Policy']).toContain("default-src 'self'")
  expect(off['Content-Security-Policy']).toContain("script-src 'self' 'sha256-abc=';")
  expect(off['Content-Security-Policy']).toContain("connect-src 'self';")
  expect(off['Content-Security-Policy']).not.toContain('worker-src')
  expect(off['Content-Security-Policy']).toContain("frame-ancestors 'none'")
  expect(off['Content-Security-Policy']).not.toContain('cloudflareinsights')
  expect(on['Content-Security-Policy']).toContain(
    "script-src 'self' 'sha256-abc=' https://static.cloudflareinsights.com/beacon.min.js;",
  )
  expect(on['Content-Security-Policy']).toContain(
    "connect-src 'self' https://cloudflareinsights.com;",
  )
  expect(off['Strict-Transport-Security']).toBe('max-age=63072000; includeSubDomains; preload')
  expect(off['X-Content-Type-Options']).toBe('nosniff')
  expect(off['Content-Security-Policy']).toContain("base-uri 'none'")
  expect(off['X-Frame-Options']).toBe('DENY')
  expect(off['Cross-Origin-Opener-Policy']).toBe('same-origin-allow-popups')
  expect(off['Referrer-Policy']).toBe('strict-origin-when-cross-origin')
  expect(off['Permissions-Policy']).toBe('camera=(), microphone=(), geolocation=()')
  expect(off['X-Robots-Tag']).toBeUndefined()
})

test('style hashes are allowed in style-src and image/favicon caching is configured', () => {
  const headers = buildSecurityHeaders({
    scriptHashes: [],
    styleHashes: ['sha256-style='],
    analyticsEnabled: false,
  })
  const file = buildHeadersFile({ scriptHashes: [], styleHashes: [], analyticsEnabled: false })

  expect(headers['Content-Security-Policy']).toContain("style-src 'self' 'sha256-style='")
  expect(file).toContain('/images/*\n  Cache-Control: public, max-age=31536000')
  expect(file).toContain('/favicon.svg\n  Cache-Control: public, max-age=86400')
  expect(file).toContain('/apple-touch-icon.png\n  Cache-Control: public, max-age=86400')
  expect(file).toContain('/logo-parts.svg\n  Cache-Control: public, max-age=86400')
})

test('extractInlineStyleHashes hashes every inline style element', () => {
  const hashes = extractInlineStyleHashes('<style>a{color:red}</style><style media="x">b{}</style>')

  expect(hashes).toHaveLength(2)
  expect(hashes.every((hash) => /^sha256-[A-Za-z0-9+/]+=*$/u.test(hash))).toBe(true)
})

test('headers file covers all routes and caches fonts and assets', () => {
  const file = buildHeadersFile({ scriptHashes: [], styleHashes: [], analyticsEnabled: false })

  expect(file).toMatch(/^\/\*\n {2}Content-Security-Policy: /u)
  expect(file).toContain('/fonts/*\n  Cache-Control: public, max-age=31536000, immutable')
  expect(file).toContain('/assets/*\n  Cache-Control: public, max-age=31536000, immutable')
  expect(file).not.toContain('/api/')
})

test('withSecurityHeaders adds headers to a response without dropping existing ones', async () => {
  const response = withSecurityHeaders(
    new Response('{}', { headers: { 'cache-control': 'no-store' } }),
    buildSecurityHeaders({ scriptHashes: [], styleHashes: [], analyticsEnabled: false }),
  )

  expect(response.headers.get('cache-control')).toBe('no-store')
  expect(response.headers.get('x-content-type-options')).toBe('nosniff')
  expect(await response.text()).toBe('{}')
})

test('extractInlineScriptHashes hashes executable inline scripts only', () => {
  const html = [
    '<script src="/a.js"></script>',
    '<script type="application/ld+json">{"a":1}</script>',
    '<script>console.log(1)</script>',
    '<script type="module" async="">import("/x.js")</script>',
  ].join('')

  const hashes = extractInlineScriptHashes(html)

  expect(hashes).toHaveLength(2)
  expect(hashes[0]).toBe('sha256-CihokcEcBW4atb/CW/XWsvWwbTjqwQlE9nj9ii5ww5M=')
  expect(hashes.every((hash) => /^sha256-[A-Za-z0-9+/]+=*$/u.test(hash))).toBe(true)
})

test('the dev server sends no CSP, which would block its inline scripts', () => {
  const headers = buildSecurityHeaders({
    scriptHashes: [],
    styleHashes: [],
    analyticsEnabled: false,
    development: true,
  })

  expect(headers['Content-Security-Policy']).toBeUndefined()
  expect(headers['X-Content-Type-Options']).toBe('nosniff')
})
