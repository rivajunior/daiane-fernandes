import { expect, type Page, test } from '@playwright/test'

import { gotoHome } from './support'

// Everything else on the page: headings, text, buttons, illustrations and cards.
const NOT_PHOTOS = [
  '#about-title',
  '.about__photo figcaption',
  '.about__copy .button',
  '#atendimento .carousel',
  '.plate__art',
  '.plate__values li:first-child',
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
  test(`at ${width}px the photo further down sharpens as it rises and then stays sharp`, async ({
    page,
  }) => {
    await open(page, width)
    const photo = '.about__photo img'

    await placeAt(page, photo, 0.97)
    expect(await blurOf(page, photo), 'entering').toBeGreaterThan(6)
    await placeAt(page, photo, 0.85)
    expect(await blurOf(page, photo), 'still arriving').toBeGreaterThan(1)
    await placeAt(page, photo, 0.62)
    expect(await blurOf(page, photo), 'a third of the way up').toBe(0)
    await placeAt(page, photo, 0)
    expect(await blurOf(page, photo), 'at the top').toBe(0)
  })

  test(`at ${width}px nothing but the photos is ever blurred`, async ({ page }) => {
    await open(page, width)

    for (const block of NOT_PHOTOS) {
      for (const part of [0.97, 0.85, 0.5]) {
        await placeAt(page, block, part)
        expect(await blurOf(page, block), `${block} at ${part}`).toBe(0)
      }
    }
  })
}

test('the opening photo sharpens on load, its text does not blur, and nothing blurs on the way out', async ({
  page,
}) => {
  await open(page, 1280)

  const sharpening = await page.evaluate(`
    document.getAnimations()
      .filter((animation) => animation.animationName === 'sharpen')
      .map((animation) => animation.effect.target.closest('.hero__figure') ? 'photo' : 'text')
  `)
  expect(new Set(sharpening as string[])).toEqual(new Set(['photo']))
  expect(await blurOf(page, '#hero-title')).toBe(0)
  expect(await blurOf(page, '.hero__copy .button')).toBe(0)

  await page.evaluate("window.scrollTo({ top: 350, behavior: 'instant' })")
  await page.evaluate(settle)
  expect(await blurOf(page, '.hero__photo')).toBe(0)
})

test('with reduced motion nothing is ever blurred', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await gotoHome(page)

  for (const block of ['.about__photo img', '.hero__photo', ...NOT_PHOTOS]) {
    await placeAt(page, block, 0.97)
    expect(await blurOf(page, block), block).toBe(0)
  }
})
