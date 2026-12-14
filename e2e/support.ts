import type { Page } from '@playwright/test'

export const BEACON = 'https://static.cloudflareinsights.com/beacon.min.js'

/**
 * Stands in for the Web Analytics beacon, which a build with a token loads. The real one would send
 * data from the tests, and the refusal it gets back here is logged as a console error.
 */
export async function stubBeacon(page: Page): Promise<void> {
  await page.route(BEACON, async (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      headers: { 'access-control-allow-origin': '*' },
      body: '',
    }),
  )
}

// Animations that run on their own clock. Scroll-driven ones never finish.
const LOAD_ANIMATIONS = `Promise.allSettled(
  document.getAnimations()
    .filter((animation) => animation.timeline instanceof DocumentTimeline)
    .map((animation) => animation.finished),
)`

/**
 * Opens the home page and waits until it has settled: fonts change the layout when they arrive, and
 * the hero animates into place.
 */
export async function gotoHome(page: Page): Promise<void> {
  await page.goto('/')
  await page.evaluate('document.fonts.ready.then(() => true)')
  await page.evaluate(LOAD_ANIMATIONS)
}
