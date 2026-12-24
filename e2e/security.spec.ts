import { expect, test } from '@playwright/test'

import { BEACON, stubBeacon } from './support'

test('the built page breaks none of its own content security policy', async ({ page }) => {
  await page.addInitScript(`
    globalThis.violations = []
    addEventListener('securitypolicyviolation', (event) => {
      globalThis.violations.push(event.violatedDirective + ' ' + event.blockedURI)
    })
  `)
  await stubBeacon(page)
  // The last thing the page loads: a policy that refused it would have said so by then.
  const beacon = page.waitForRequest(BEACON)

  await page.goto('/?utm_source=instagram')
  await page.evaluate('document.fonts.ready.then(() => true)')
  await beacon

  // The policy is there to be broken, so an empty list means something.
  await expect(page.locator('meta[http-equiv="content-security-policy" i]')).toHaveAttribute(
    'content',
    /default-src 'self'.*script-src [^;]*'sha256-/u,
  )
  await expect(page.locator('a[data-section="header"]')).toHaveAttribute('href', /instagram/u)
  expect(await page.evaluate('globalThis.violations')).toEqual([])
})

test('the headers a meta tag cannot carry come with every file', async ({ request }) => {
  const headers = (await request.get('/')).headers()

  expect(headers['content-security-policy']).toBe("frame-ancestors 'none'")
  expect(headers['strict-transport-security']).toBe('max-age=63072000; includeSubDomains; preload')
  expect(headers['x-content-type-options']).toBe('nosniff')
  expect(headers['x-frame-options']).toBe('DENY')
  expect(headers['cross-origin-opener-policy']).toBe('same-origin-allow-popups')
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin')
  expect(headers['permissions-policy']).toBe('camera=(), microphone=(), geolocation=()')
})

test('an unknown address answers 404 with a page in Portuguese', async ({ page }) => {
  const response = await page.goto('/nao-existe')

  expect(response!.status()).toBe(404)
  expect(response!.headers()['x-frame-options']).toBe('DENY')
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Página não encontrada')
})

test('processed files are cached for a year', async ({ page, request }) => {
  await page.goto('/')
  const photo = await page.locator('.hero__photo').getAttribute('src')

  expect(photo).toMatch(/^\/_astro\//u)
  expect((await request.get(photo!)).headers()['cache-control']).toBe(
    'public, max-age=31536000, immutable',
  )
})

test('crawlers are pointed at a sitemap that lists only the home page', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain('Sitemap: https://daianefernandes.ntr.br/sitemap-index.xml')

  const index = await (await request.get('/sitemap-index.xml')).text()
  expect(index).toContain('https://daianefernandes.ntr.br/sitemap-0.xml')
  const pages = await (await request.get('/sitemap-0.xml')).text()
  expect(pages.match(/<loc>[^<]*<\/loc>/gu)).toEqual(['<loc>https://daianefernandes.ntr.br/</loc>'])
})

test('the old sitemap address leads to the new one', async ({ request }) => {
  const response = await request.get('/sitemap.xml', { maxRedirects: 0 })

  expect(response.status()).toBe(301)
  expect(response.headers().location).toBe('/sitemap-index.xml')
})

test('only the workers.dev address asks search engines to stay away', async ({ request }) => {
  const copy = await request.get('/', {
    headers: { host: 'daiane-fernandes.daiane-fernandes.workers.dev' },
  })

  expect(copy.headers()['x-robots-tag']).toBe('noindex')
  expect(copy.headers()['x-frame-options']).toBe('DENY')
  expect((await request.get('/')).headers()['x-robots-tag']).toBeUndefined()
})

test('the photo placeholder comes with the page, not as another request', async ({ page }) => {
  await page.goto('/')

  await expect(page.locator('.hero__figure picture')).toHaveCSS(
    'background-image',
    /^url\("data:image\/webp;base64,/u,
  )
})
