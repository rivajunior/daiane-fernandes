import { expect, type Page, test } from '@playwright/test'

import { clipsPartWay, drawn, notOne, outlineOf, scrollTo, WHOLE } from './drawn'
import { gotoHome } from './support'

// Brings the element to the middle of the screen.
async function center(page: Page, selector: string) {
  await page.evaluate(
    `document.querySelector('${selector}').scrollIntoView({ block: 'center', behavior: 'instant' })`,
  )
}

// A place with no booking button in the page.
const ELSEWHERE = '#faq-title'

async function open(
  page: Page,
  width: number,
  reducedMotion: 'reduce' | 'no-preference',
  height = 800,
) {
  await page.emulateMedia({ reducedMotion })
  await page.setViewportSize({ width, height })
  await gotoHome(page)
}

// On a phone the bottom button hands over to the hero and closing buttons, and steps back for the
// two in the middle of the page.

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
  test(`at ${width}px the floating button takes over from the hero button`, async ({ page }) => {
    await open(page, width, 'no-preference')
    const hero = '.hero__copy .button'
    expect(await drawn(page)).toEqual(['hero'])

    // The first scroll: a stand-in, saying the same, is exactly where the hero button was.
    await scrollTo(page, 2)
    expect(await drawn(page)).toEqual(['standIn'])
    const standIn = (await page.locator('.mobile-stand-in').boundingBox())!
    const place = (await page.locator(hero).boundingBox())!
    for (const side of ['x', 'y', 'width', 'height'] as const) {
      expect(Math.abs(standIn[side] - place[side]), side).toBeLessThan(3)
    }
    expect(await outlineOf(page, hero)).toBe('dashed')

    // Then the booking button, at the bottom of the screen.
    await scrollTo(page, 300)
    expect(await drawn(page)).toEqual(['floating'])
    const rest = (await page.locator('.mobile-cta').boundingBox())!
    expect(rest.y + rest.height).toBeCloseTo(800 - 16, 0)
  })

  test(`at ${width}px there is one booking button all the way from the hero`, async ({ page }) => {
    await open(page, width, 'no-preference')

    expect(await notOne(page, 0, 600)).toEqual([])
  })
}

test('no button is ever drawn part of the way through a swap', async ({ page }) => {
  await open(page, 412, 'no-preference')
  const dock = async (selector: string) =>
    page.evaluate<string>(`getComputedStyle(document.querySelector('${selector}')).clipPath`)

  // Half-way down, where the stand-in hands over to the floating button, only one of the two shows.
  await scrollTo(page, 96)
  await expect.poll(async () => dock('.mobile-cta')).not.toBe(await dock('.mobile-stand-in'))

  for (const clip of await clipsPartWay(page)) {
    expect(clip).toMatch(WHOLE)
  }
})

test('keyboard focus keeps the hero button where it is', async ({ page }) => {
  await open(page, 412, 'no-preference')
  await page.evaluate(
    'document.querySelector(".hero__copy .button").focus({ preventScroll: true, focusVisible: true })',
  )
  await scrollTo(page, 40)

  expect(await drawn(page)).toEqual(['hero'])
})

for (const selector of ['.hero__copy .button', '.button[data-section="closing"]']) {
  test(`scrolling away from a focused ${selector} brings the floating button back`, async ({
    page,
  }) => {
    await open(page, 412, 'no-preference')
    await center(page, selector)
    await page.evaluate(
      `document.querySelector('${selector}').focus({ preventScroll: true, focusVisible: true })`,
    )
    // A place with no booking button in the page.
    await scrollTo(page, 3000)

    expect(await drawn(page)).toEqual(['floating'])
  })
}

test('a pressed page button does not uncover its outline', async ({ page }) => {
  await open(page, 412, 'no-preference')
  const button = page.locator('.hero__copy .button')
  const before = (await button.boundingBox())!
  await button.hover()
  await page.mouse.down()
  await page.evaluate(
    'Promise.all(document.querySelector(".hero__copy .button").getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished))',
  )

  expect((await button.boundingBox())!.width).toBeCloseTo(before.width, 0)
})

test('a screen too short for the hero button still has one button at the top', async ({ page }) => {
  await open(page, 400, 'no-preference', 500)

  expect(await drawn(page)).toHaveLength(1)
})

test('with reduced motion there is no outline and no stand-in', async ({ page }) => {
  await open(page, 412, 'reduce')

  await expect(page.locator('.mobile-stand-in')).toBeHidden()
  expect(await outlineOf(page, '.hero__copy .button')).toBe('none')
})

// Puts the closing button's top this far above the top of the floating button's place.
async function closingAbovePlace(page: Page, distance: number) {
  await page.evaluate(`(() => {
    const top = document.querySelector('.button[data-section="closing"]').getBoundingClientRect().top + scrollY
    const place = document.querySelector('.mobile-bar').getBoundingClientRect().top
    window.scrollTo({ top: top - place + ${distance}, behavior: 'instant' })
  })()`)
}

for (const width of [368, 375, 412]) {
  test(`at ${width}px the closing button takes the floating button's place`, async ({ page }) => {
    await open(page, width, 'no-preference')
    const closing = '.button[data-section="closing"]'

    // Still below the floating button's place: an outline waits, and nothing flies to it.
    await closingAbovePlace(page, -40)
    expect(await drawn(page)).toEqual(['floating'])
    expect(await outlineOf(page, closing)).toBe('dashed')
    const waiting = (await page.locator('.mobile-cta').boundingBox())!
    expect(waiting.y + waiting.height).toBeCloseTo(800 - 16, 0)

    // Reaching it: they are the same box, and the page's own button is the one.
    await closingAbovePlace(page, 1)
    expect(await drawn(page)).toEqual(['closing'])
    const place = (await page.locator(closing).boundingBox())!
    for (const side of ['x', 'y', 'width', 'height'] as const) {
      expect(Math.abs(waiting[side] - place[side]), side).toBeLessThan(3)
    }
    await closingAbovePlace(page, 200)
    expect(await drawn(page)).toEqual(['closing'])
  })

  test(`at ${width}px there is one booking button all the way around the closing button`, async ({
    page,
  }) => {
    await open(page, width, 'no-preference')
    await closingAbovePlace(page, -150)
    const from = await page.evaluate<number>('scrollY')
    const to = await page.evaluate<number>('document.documentElement.scrollHeight - innerHeight')

    expect(await notOne(page, from, to)).toEqual([])
  })
}

test('the closing button slides under the header without the floating one beside it', async ({
  page,
}) => {
  await open(page, 400, 'no-preference', 568)
  const top = await page.evaluate<number>(
    `document.querySelector('.button[data-section="closing"]').getBoundingClientRect().top + scrollY`,
  )

  expect(await notOne(page, top - 70, top)).toEqual([])
})

// Whatever the screen's height, the end of the page is a settled state: the closing button is in
// view with the bottom button hidden, or the bottom button rests in its usual place at the bottom,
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

    expect(await drawn(page)).toHaveLength(1)
    // Either way the floating one is in its usual place, or not there at all.
    expect(now.opacity * Math.abs(now.bar.top - (height - now.bar.height - 16))).toBeLessThan(1)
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
