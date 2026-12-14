// Usage: node scripts/measure.ts <url>
// Loads the page as a phone would and reports what it downloaded, so two builds can be compared.
import { pathToFileURL } from 'node:url'

import { chromium, devices, type Request } from '@playwright/test'

/** How many bytes of the page are inline CSS, inline script, structured data and everything else. */
export function splitHtml(html: string): {
  css: number
  js: number
  data: number
  markup: number
} {
  const sizes = { css: 0, js: 0, data: 0 }
  for (const [, body = ''] of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gu)) {
    sizes.css += Buffer.byteLength(body)
  }
  for (const [, attributes = '', body = ''] of html.matchAll(
    /<script([^>]*)>([\s\S]*?)<\/script>/gu,
  )) {
    sizes[attributes.includes('ld+json') ? 'data' : 'js'] += Buffer.byteLength(body)
  }
  return { ...sizes, markup: Buffer.byteLength(html) - sizes.css - sizes.js - sizes.data }
}

async function measure(url: string): Promise<void> {
  const browser = await chromium.launch()
  const page = await browser.newPage(devices['Pixel 7'])
  // Cloudflare's own script is not part of either build.
  await page.route(/cloudflareinsights/u, async (route) => route.abort())

  const downloads: Array<{ type: string; bytes: number }> = []
  const pending: Array<Promise<void>> = []
  const record = async (request: Request): Promise<void> => {
    const { responseBodySize } = await request.sizes()
    downloads.push({ type: request.resourceType(), bytes: responseBodySize })
  }
  page.on('requestfinished', (request) => {
    pending.push(record(request))
  })

  const response = await page.goto(url)
  const html = await response!.text()
  // Scroll to the end, so that the lazy images load too.
  for (let y = 0; y < 14_000; y += 500) {
    // oxlint-disable-next-line no-await-in-loop
    await page.mouse.wheel(0, 500)
    // oxlint-disable-next-line no-await-in-loop
    await page.waitForTimeout(60)
  }
  await page.waitForTimeout(1500)
  await Promise.all(pending)
  await browser.close()

  const transferred: Record<string, { requests: number; bytes: number }> = {}
  for (const { type, bytes } of downloads) {
    const total = (transferred[type] ??= { requests: 0, bytes: 0 })
    total.requests += 1
    total.bytes += bytes
  }
  console.log(JSON.stringify({ html: splitHtml(html), transferred }, null, 2))
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await measure(process.argv[2] ?? 'http://localhost:4173/')
}
