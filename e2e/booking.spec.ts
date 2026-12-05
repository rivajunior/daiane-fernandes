import { AxeBuilder } from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

import { gotoHome } from './support'

// The booking buttons that sit in the page, as opposed to the one that follows the visitor.
const IN_PAGE = [
  '.hero__copy .button',
  '.button[data-section="how-it-works"]',
  '.button[data-section="online"]',
  '.button[data-section="closing"]',
]

// Brings the element to the middle of the screen.
async function center(page: Page, selector: string) {
  await page.evaluate(
    `document.querySelector('${selector}').scrollIntoView({ block: 'center', behavior: 'instant' })`,
  )
}

// A place with no booking button in the page.
const ELSEWHERE = '#faq-title'

async function open(page: Page, width: number, reducedMotion: 'reduce' | 'no-preference') {
  await page.emulateMedia({ reducedMotion })
  await page.setViewportSize({ width, height: 800 })
  await gotoHome(page)
}

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`on a phone with motion set to ${reducedMotion} only one booking button shows at a time`, async ({
    page,
  }) => {
    await open(page, 412, reducedMotion)
    const bar = page.locator('.mobile-cta')
    for (const selector of IN_PAGE) {
      await center(page, ELSEWHERE)
      await expect(bar, `away from ${selector}`).toBeVisible()
      await center(page, selector)
      await expect(bar, selector).toBeHidden()
    }
  })

  test(`on a wide screen with motion set to ${reducedMotion} the header button steps back beside another`, async ({
    page,
  }) => {
    await open(page, 1280, reducedMotion)
    const button = page.locator('.header-cta')
    const outlined = 'rgba(0, 0, 0, 0)'
    const filled = 'rgb(20, 63, 49)'
    await expect(button).toBeVisible()
    await expect(button).toHaveCSS('background-color', outlined)

    for (const selector of IN_PAGE) {
      await center(page, ELSEWHERE)
      await expect(button, `away from ${selector}`).toHaveCSS('background-color', filled)
      await center(page, selector)
      await expect(button, selector).toHaveCSS('background-color', outlined)
    }
    const results = await new AxeBuilder({ page }).include('.site-header').analyze()
    expect(results.violations).toEqual([])
  })
}

test('on a screen too short to show the first button, the bottom one is there', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 420 })
  await gotoHome(page)

  await expect(page.locator('.mobile-cta')).toBeInViewport({ ratio: 1 })
})

for (const [width, selector] of [
  [412, '.mobile-cta'],
  [1280, '.header-cta'],
] as const) {
  test(`at ${width}px the page does not open with the second button fading away`, async ({
    page,
  }) => {
    await page.addInitScript(`
      window.transitions = []
      addEventListener('transitionrun', (event) => {
        if (event.target.matches('${selector}')) window.transitions.push(event.propertyName)
      }, true)
    `)
    await open(page, width, 'no-preference')

    expect(await page.evaluate('window.transitions')).toEqual([])
  })
}

test('on a phone the bottom button eases out and back instead of snapping', async ({ page }) => {
  await open(page, 412, 'no-preference')
  const seen = new Set<number>()

  // Scroll the whole page in small steps, and note how opaque the bottom button is each time.
  const last = await page.evaluate<number>('document.documentElement.scrollHeight - innerHeight')
  for (let top = 0; top <= last; top += 30) {
    await page.evaluate(`window.scrollTo({ top: ${top}, behavior: 'instant' })`)
    await page.evaluate(
      'new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))',
    )
    seen.add(
      Number(
        await page.evaluate("getComputedStyle(document.querySelector('.mobile-cta')).opacity"),
      ),
    )
  }

  expect(seen.has(0)).toBe(true)
  expect(seen.has(1)).toBe(true)
  expect([...seen].filter((opacity) => opacity > 0 && opacity < 1).length).toBeGreaterThan(2)
})

// The bottom button and a button in the page, as boxes on the screen.
async function boxes(page: Page, selector: string) {
  await page.evaluate(
    'new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))',
  )
  return page.evaluate<{ page: Box; bar: Box; opacity: number }>(`(() => {
    const box = (node) => {
      const { top, left, width, height } = node.getBoundingClientRect()
      return { top, left, width, height }
    }
    const bar = document.querySelector('.mobile-cta')
    return {
      page: box(document.querySelector('${selector}')),
      bar: box(bar),
      opacity: Number(getComputedStyle(bar).opacity),
    }
  })()`)
}

interface Box {
  top: number
  left: number
  width: number
  height: number
}

// The first width where the hero text fits on one line, a common small phone, and a larger one.
for (const width of [368, 375, 412]) {
  test(`at ${width}px the bottom button hands over to the hero button and the closing button`, async ({
    page,
  }) => {
    await open(page, width, 'no-preference')
    const hero = '.hero__copy .button'
    const closing = '.button[data-section="closing"]'
    const scrollBy = async (top: number) =>
      page.evaluate(`window.scrollTo({ top: ${top}, behavior: 'instant' })`)

    // Opening the page: the hero button is on show, and the bottom button is exactly on it.
    let now = await boxes(page, hero)
    expect(now.bar.height, 'the hero text fits on one line').toBeCloseTo(now.page.height, 0)
    expect(now.bar.top).toBeCloseTo(now.page.top, 0)
    expect(now.bar.left).toBeCloseTo(now.page.left, 0)
    expect(now.bar.width).toBeCloseTo(now.page.width, 0)
    expect(now.opacity).toBe(0)

    // Scrolling away: it fades in, peels off the hero button and drops towards the bottom.
    await scrollBy(300)
    now = await boxes(page, hero)
    expect(now.opacity).toBe(1)
    expect(now.bar.top).toBeGreaterThan(now.page.top + 40)

    // Further down it rests at the bottom of the screen.
    await center(page, '#atendimento .carousel')
    now = await boxes(page, hero)
    const rest = now.bar.top
    expect(now.opacity).toBe(1)
    expect(rest + now.bar.height).toBeGreaterThan((await page.evaluate<number>('innerHeight')) - 40)

    // Towards the closing button it rises ahead of it, then fades out into it.
    const place = async (part: number) => {
      await page.evaluate(`(() => {
        const top = document.querySelector('${closing}').getBoundingClientRect().top + scrollY
        window.scrollTo({ top: top - innerHeight * ${part}, behavior: 'instant' })
      })()`)
      return boxes(page, closing)
    }

    now = await place(0.97)
    expect(now.bar.top, 'on its way').toBeLessThan(rest)
    expect(now.opacity).toBe(1)
    now = await place(0.5)
    expect(now.bar.top).toBeCloseTo(now.page.top, 0)
    expect(now.bar.height).toBeCloseTo(now.page.height, 0)
    expect(now.opacity).toBe(0)
  })
}

// Whatever the screen's height, the end of the page is a settled state: the closing button is on
// screen with the bottom button hidden, or the bottom button rests in its usual place at the bottom,
// clear of the footer's text. It is never caught in flight half-way over the footer.
for (const height of [568, 600, 640, 667, 700, 740, 812, 876, 932, 1000]) {
  test(`at ${height}px tall the bottom button is never caught in flight at the end of the page`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.setViewportSize({ width: 400, height })
    await gotoHome(page)
    const resting = (await boxes(page, '.mobile-bar')).bar.top
    await page.evaluate(
      "window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })",
    )
    const now = await boxes(page, '.button[data-section="closing"]')

    const closingOnScreen = Number(now.page.top >= 0 && now.page.top + now.page.height <= height)
    // Either way it is in its usual place, or not there at all.
    expect(now.opacity * Math.abs(now.bar.top - (height - now.bar.height - 16))).toBeLessThan(1)
    expect(closingOnScreen * now.opacity, 'hidden while the closing button is on screen').toBe(0)
    expect(resting).toBeGreaterThan(0)
  })
}

// Through the part of the page around each of the two buttons in the middle, the bottom button is
// never half faded while a button in the page is in the strip it occupies: it is gone before such a
// button rises from the bottom edge, and back once it has left at the top.
for (const [width, height] of [
  [400, 876],
  [412, 800],
  [375, 667],
] as const) {
  for (const section of ['how-it-works', 'online']) {
    test(`at ${width}x${height} the bottom button is never half faded beside the ${section} button`, async ({
      page,
    }) => {
      await open(page, width, 'no-preference')
      await page.setViewportSize({ width, height })

      const caught = await page.evaluate<string[]>(`(async () => {
        const frames = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
        const buttons = [...document.querySelectorAll('main .button')]
        const target = document.querySelector('.button[data-section="${section}"]')
        const bar = document.querySelector('.mobile-cta')
        const at = target.getBoundingClientRect().top + scrollY
        const caught = []
        for (let top = at - innerHeight - 100; top <= at + 200; top += 8) {
          scrollTo({ top, behavior: 'instant' })
          await frames()
          const strip = bar.getBoundingClientRect()
          const opacity = Number(getComputedStyle(bar).opacity)
          const beside = buttons.filter((button) => {
            const box = button.getBoundingClientRect()
            return box.bottom > strip.top - 24 && box.top < strip.bottom + 24
          })
          if (opacity > 0 && opacity < 1 && beside.length > 0) {
            caught.push(top + ': opacity ' + opacity + ' beside ' + beside[0].dataset.section)
          }
        }
        return caught
      })()`)

      expect(caught).toEqual([])
    })
  }
}

test('below 23rem the bottom button keeps to the plain swap', async ({ page }) => {
  await open(page, 360, 'no-preference')
  const bar = page.locator('.mobile-cta')

  await expect(bar).toBeHidden()
  await center(page, ELSEWHERE)
  await expect(bar).toBeVisible()
})
