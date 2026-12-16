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

// How opaque the header button's fill is: 1 filled, 0 an outline.
async function fillOf(page: Page) {
  return page.evaluate<number>(`(() => {
    const context = document.createElement('canvas').getContext('2d')
    context.fillStyle = getComputedStyle(document.querySelector('.header-cta')).backgroundColor
    context.fillRect(0, 0, 1, 1)
    return context.getImageData(0, 0, 1, 1).data[3] / 255
  })()`)
}

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  // With motion allowed, a phone's hero button turns into the bottom one rather than replacing it,
  // which handoff.spec.ts follows.
  const replaced = reducedMotion === 'reduce' ? IN_PAGE : IN_PAGE.slice(1)

  test(`on a phone with motion set to ${reducedMotion} only one booking button shows at a time`, async ({
    page,
  }) => {
    await open(page, 412, reducedMotion)
    const bar = page.locator('.mobile-cta')
    for (const selector of replaced) {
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
    await expect(button).toBeVisible()
    await expect.poll(async () => fillOf(page)).toBe(0)

    for (const selector of IN_PAGE) {
      await center(page, ELSEWHERE)
      await expect.poll(async () => fillOf(page), `away from ${selector}`).toBe(1)
      await center(page, selector)
      await expect.poll(async () => fillOf(page), selector).toBe(0)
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

// Two buttons in the middle of the page can be on screen together. The header button stays an
// outline for as long as either is mid-screen, and does not flash back to filled when the second
// one starts to enter.
for (const [width, height] of [
  [1280, 800],
  [1728, 965],
] as const) {
  test(`at ${width}x${height} the header button stays an outline while a button in the page is mid-screen`, async ({
    page,
  }) => {
    await open(page, width, 'no-preference')
    await page.setViewportSize({ width, height })

    const caught = await page.evaluate<string[]>(`(async () => {
      const frames = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
      const header = document.querySelector('.header-cta')
      const headerBottom = document.querySelector('.site-header').getBoundingClientRect().bottom
      const buttons = [...document.querySelectorAll('main .button')]
        .filter((button) => ['how-it-works', 'online'].includes(button.dataset.section))
      const start = buttons[0].getBoundingClientRect().top + scrollY - innerHeight
      const end = buttons[1].getBoundingClientRect().top + scrollY + 200
      const context = document.createElement('canvas').getContext('2d')
      const caught = []
      for (let top = start; top <= end; top += 10) {
        scrollTo({ top, behavior: 'instant' })
        await frames()
        const midScreen = buttons.some((button) => {
          const box = button.getBoundingClientRect()
          return box.top > headerBottom + 220 && box.bottom < innerHeight - 220
        })
        const fill = getComputedStyle(header).backgroundColor
        context.clearRect(0, 0, 1, 1)
        context.fillStyle = fill
        context.fillRect(0, 0, 1, 1)
        const filled = context.getImageData(0, 0, 1, 1).data[3] > 0
        if (midScreen && filled) caught.push(Math.round(top) + ': ' + fill)
      }
      return caught
    })()`)

    expect(caught).toEqual([])
  })
}
