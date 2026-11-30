import { expect, type Page, test } from '@playwright/test'

import { gotoHome } from './support'

// One of each kind of block: headings, text, photos, illustrations and cards.
const KINDS = [
  '#about-title',
  '.about__photo',
  '.about__copy .button',
  '#atendimento .carousel',
  '.plate__art',
  '.plate__questions li:first-child',
  '.steps li:first-child',
  '.online__art',
  '#avaliacoes .carousel',
  '.faq__list details:first-child',
  '.closing__art',
]

const settle = 'new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))'

// How blurred an element is drawn, in pixels, counting its ancestors.
async function blurOf(page: Page, selector: string) {
  return page.evaluate<number>(`(() => {
    let blur = 0
    for (let node = document.querySelector('${selector}'); node; node = node.parentElement) {
      blur = Math.max(blur, Number(getComputedStyle(node).filter.match(/blur\\(([\\d.]+)px/)?.[1] ?? 0))
    }
    return blur
  })()`)
}

// Scrolls until the element's top is this far down the screen: 0 is the top edge, 1 the bottom.
async function placeAt(page: Page, selector: string, part: number) {
  await page.evaluate(`(() => {
    const box = document.querySelector('${selector}').getBoundingClientRect()
    window.scrollTo({ top: box.top + scrollY - innerHeight * ${part}, behavior: 'instant' })
  })()`)
  await page.evaluate(settle)
}

async function open(page: Page, width: number, height = 800) {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width, height })
  await gotoHome(page)
}

for (const width of [412, 1280]) {
  test(`at ${width}px every kind of block sharpens as it rises and then stays sharp`, async ({
    page,
  }) => {
    await open(page, width)

    for (const block of KINDS) {
      await placeAt(page, block, 0.97)
      expect(await blurOf(page, block), `${block} entering`).toBeGreaterThan(6)
      await placeAt(page, block, 0.85)
      expect(await blurOf(page, block), `${block} still arriving`).toBeGreaterThan(1)
      await placeAt(page, block, 0.62)
      expect(await blurOf(page, block), `${block} a third of the way up`).toBe(0)
      await placeAt(page, block, 0)
      expect(await blurOf(page, block), `${block} at the top`).toBe(0)
    }
  })
}

test('the opening photo sharpens on load like its text, and neither blurs on the way out', async ({
  page,
}) => {
  await open(page, 1280)

  const sharpening = await page.evaluate(`
    document.getAnimations()
      .filter((animation) => animation.animationName === 'sharpen')
      .map((animation) => animation.effect.target.closest('.hero__figure') ? 'photo' : 'text')
  `)
  expect(new Set(sharpening as string[])).toEqual(new Set(['photo', 'text']))

  await page.evaluate("window.scrollTo({ top: 350, behavior: 'instant' })")
  await page.evaluate(settle)
  expect(await blurOf(page, '.hero__photo')).toBe(0)
  expect(await blurOf(page, '#hero-title')).toBe(0)
})

for (const height of [640, 1600]) {
  test(`at ${height}px tall the last blocks are sharp at the bottom of the page`, async ({
    page,
  }) => {
    await open(page, 412, height)
    await page.evaluate(
      "window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })",
    )
    await page.evaluate(settle)

    expect(await blurOf(page, '.closing__line')).toBe(0)
    expect(await blurOf(page, '#contato .button')).toBe(0)
  })
}

test('a control with keyboard focus is sharp, even low on the screen', async ({ page }) => {
  await open(page, 412)
  const button = '.about__copy .button'
  await placeAt(page, button, 0.9)
  expect(await blurOf(page, button)).toBeGreaterThan(1)

  await page.evaluate(`document.querySelector('${button}').focus({ preventScroll: true })`)

  await expect.poll(async () => blurOf(page, button)).toBe(0)
})

test('with reduced motion nothing is ever blurred', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await gotoHome(page)

  for (const block of KINDS) {
    await placeAt(page, block, 0.97)
    expect(await blurOf(page, block), block).toBe(0)
  }
})
