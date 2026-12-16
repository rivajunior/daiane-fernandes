import { expect, type Page, test } from '@playwright/test'

import { gotoHome } from './support'

async function open(page: Page, width: number, reducedMotion: 'reduce' | 'no-preference') {
  await page.emulateMedia({ reducedMotion })
  await page.setViewportSize({ width, height: 800 })
  await gotoHome(page)
}

async function scrollBy(page: Page, distance: number) {
  const before = (await box(page, 'main')).y
  await page.mouse.wheel(0, distance)
  // Also proves that shrinking the header does not shift the page underneath.
  await expect.poll(async () => (await box(page, 'main')).y).toBeCloseTo(before - distance, 0)
}

async function box(page: Page, selector: string) {
  return (await page.locator(selector).boundingBox())!
}

async function logoParts(page: Page) {
  return {
    header: await box(page, '.site-header'),
    monogram: await box(page, '.site-header .logo__monogram'),
    daiane: await box(page, '.site-header .logo__daiane'),
    fernandes: await box(page, '.site-header .logo__fernandes'),
    subtitle: await box(page, '.site-header .logo__subtitle'),
  }
}

test('at the top the name is stacked on two lines', async ({ page }) => {
  await open(page, 1280, 'no-preference')
  const { header, daiane, fernandes, subtitle } = await logoParts(page)

  expect(header.height).toBeCloseTo(92, 0)
  expect(fernandes.y).toBeGreaterThan(daiane.y + daiane.height)
  expect(subtitle.y).toBeGreaterThan(fernandes.y + fernandes.height)
})

for (const width of [320, 360, 390, 1280]) {
  test(`once scrolled at ${width}px the header is compact with the name on one line`, async ({
    page,
  }) => {
    await open(page, width, 'no-preference')
    await scrollBy(page, 400)
    const { header, monogram, daiane, fernandes } = await logoParts(page)

    expect(header.height).toBeLessThanOrEqual(57)
    // One line, in reading order, and the role has faded away.
    expect(Math.abs(fernandes.y - daiane.y)).toBeLessThan(2)
    expect(daiane.x).toBeGreaterThan(monogram.x + monogram.width)
    expect(fernandes.x).toBeGreaterThan(daiane.x + daiane.width)
    await expect(page.locator('.site-header .logo__subtitle')).toHaveCSS('opacity', '0')
    // Everything fits inside the header and the screen.
    expect(monogram.y).toBeGreaterThanOrEqual(0)
    expect(monogram.y + monogram.height).toBeLessThanOrEqual(header.height)
    expect(fernandes.x + fernandes.width).toBeLessThanOrEqual(width - 16)
  })
}

for (const width of [320, 1280]) {
  test(`at ${width}px the moving parts stay inside the header and apart from each other`, async ({
    page,
  }) => {
    await open(page, width, 'no-preference')
    for (let step = 0; step < 8; step += 1) {
      await scrollBy(page, 12)
      const { header, monogram, daiane, fernandes } = await logoParts(page)

      expect(monogram.y + monogram.height).toBeLessThanOrEqual(header.height)
      expect(daiane.y + daiane.height).toBeLessThanOrEqual(header.height)
      const sideBySide = fernandes.x >= daiane.x + daiane.width
      const stacked = fernandes.y >= daiane.y + daiane.height - 0.5
      expect(sideBySide || stacked).toBe(true)
    }
  })
}

test('with reduced motion the logo switches without intermediate states', async ({ page }) => {
  await open(page, 1280, 'reduce')
  await scrollBy(page, 24)
  expect((await logoParts(page)).header.height).toBeCloseTo(92, 0)

  await scrollBy(page, 176)
  expect((await logoParts(page)).header.height).toBeLessThanOrEqual(57)
})

async function logoRight(page: Page) {
  const { monogram, daiane, fernandes, subtitle } = await logoParts(page)
  return Math.max(...[monogram, daiane, fernandes, subtitle].map((part) => part.x + part.width))
}

async function expectInside(page: Page, selector: string) {
  const header = await box(page, '.site-header')
  const item = await box(page, selector)
  expect(item.y, selector).toBeGreaterThanOrEqual(header.y)
  expect(item.y + item.height, selector).toBeLessThanOrEqual(header.y + header.height)
  expect(item.x + item.width, selector).toBeLessThanOrEqual(page.viewportSize()!.width)
}

const STATES = [
  { state: 'at the top', distance: 0 },
  { state: 'once scrolled', distance: 400 },
] as const

for (const { state, distance } of STATES) {
  for (const width of [1184, 1280]) {
    test(`at ${width}px ${state} the menu and button fit beside the logo`, async ({ page }) => {
      await open(page, width, 'no-preference')
      await scrollBy(page, distance)
      const nav = await box(page, '.site-nav')
      const button = await box(page, '.header-cta')

      expect(nav.x).toBeGreaterThan((await logoRight(page)) + 8)
      expect(button.x).toBeGreaterThan(nav.x + nav.width)
      // One line of links.
      expect(nav.height).toBeLessThan(40)
      await expectInside(page, '.site-nav')
      await expectInside(page, '.header-cta')
      await expect(page.locator('.mobile-cta')).toBeHidden()
    })
  }

  for (const width of [768, 1024, 1183]) {
    test(`at ${width}px ${state} only the button sits beside the logo`, async ({ page }) => {
      await open(page, width, 'no-preference')
      await scrollBy(page, distance)
      await expect(page.locator('.site-nav')).toBeHidden()
      expect((await box(page, '.header-cta')).x).toBeGreaterThan((await logoRight(page)) + 8)
      await expectInside(page, '.header-cta')
      await expect(page.locator('.mobile-cta')).toBeHidden()
    })
  }
}

for (const width of [320, 412]) {
  test(`at ${width}px booking moves to the button at the bottom`, async ({ page }) => {
    await open(page, width, 'no-preference')

    await expect(page.locator('.site-nav')).toBeHidden()
    await expect(page.locator('.header-cta')).toBeHidden()
    // At the top the hero button holds its place.
    await scrollBy(page, 400)
    await expect(page.locator('.mobile-cta')).toBeInViewport({ ratio: 1 })
  })
}

test('reduced motion keeps the header heights with the menu in place', async ({ page }) => {
  await open(page, 1280, 'reduce')
  expect((await box(page, '.site-header')).height).toBeCloseTo(92, 0)
  await scrollBy(page, 200)
  expect((await box(page, '.site-header')).height).toBeLessThanOrEqual(57)
})

// Whether a click at this point of the screen would follow the header logo's link.
async function hitsLogoLink(page: Page, x: number, y: number) {
  return page.evaluate(
    `Boolean(document.elementFromPoint(${x}, ${y})?.closest('.site-header .logo-link'))`,
  )
}

for (const width of [320, 1280]) {
  test(`at ${width}px either logo leads back to the very top`, async ({ page }) => {
    await open(page, width, 'reduce')

    for (const logo of ['.site-header .logo-link', '.footer .logo-link']) {
      await page.evaluate('window.scrollTo(0, document.documentElement.scrollHeight)')
      // Near the corner, which both the full and the compact logo cover.
      await page.locator(logo).click({ position: { x: 20, y: 10 } })
      await expect.poll(async () => page.evaluate('window.scrollY')).toBe(0)
    }
  })

  test(`at ${width}px the compact logo is clickable where it is drawn, and no lower`, async ({
    page,
  }) => {
    await open(page, width, 'no-preference')
    await scrollBy(page, 400)
    const { header, monogram, fernandes } = await logoParts(page)
    const nameY = fernandes.y + fernandes.height / 2

    expect(await hitsLogoLink(page, monogram.x + 4, nameY), 'monogram').toBe(true)
    expect(await hitsLogoLink(page, fernandes.x + fernandes.width - 4, nameY), 'name').toBe(true)
    expect(
      await hitsLogoLink(page, monogram.x + 4, header.y + header.height + 4),
      'below the header',
    ).toBe(false)
  })
}

// The header's controls are always on screen, so moving to one by keyboard has nothing to scroll to.
for (const width of [320, 768, 1280]) {
  test(`at ${width}px tabbing into the header leaves the page where it is`, async ({ page }) => {
    await open(page, width, 'reduce')
    await page.evaluate('window.scrollTo(0, 1500)')
    // The skip link comes just before the header.
    await page.evaluate('document.querySelector(".skip-link").focus({ preventScroll: true })')
    const controls = await page.locator('.site-header a:visible').all()
    expect(controls.length).toBeGreaterThan(0)

    for (const control of controls) {
      await page.keyboard.press('Tab')
      await expect(control).toBeFocused()
      expect(await page.evaluate('window.scrollY')).toBe(1500)
    }
  })
}

test('pressing the compact logo lights up what is drawn, not the full logo box', async ({
  page,
}) => {
  await open(page, 412, 'reduce')
  await scrollBy(page, 400)
  const link = page.locator('.site-header .logo-link')
  // The browser's own highlight covers the link's layout box, which stays the full logo's size.
  await expect(link).toHaveCSS('-webkit-tap-highlight-color', 'rgba(0, 0, 0, 0)')

  const tint = async () =>
    page.evaluate<string>(
      "getComputedStyle(document.querySelector('.site-header .logo-link'), '::after').backgroundColor",
    )
  expect(await tint()).toBe('rgba(0, 0, 0, 0)')
  await link.hover({ position: { x: 20, y: 10 } })
  await page.mouse.down()
  expect(await tint()).not.toBe('rgba(0, 0, 0, 0)')
})
