import { expect, test, type Locator } from '@playwright/test'
import sharp from 'sharp'

import { gotoHome } from './support'

// WCAG contrast between the colour an element mostly shows and the one furthest from it, which for
// a logo is its artwork against what is behind it.
async function inkContrast(element: Locator): Promise<number> {
  await element.scrollIntoViewIfNeeded()
  const { data, info } = await sharp(await element.screenshot())
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const counts = new Map<number, number>()
  for (let at = 0; at < data.length; at += info.channels) {
    const linear = [data[at]!, data[at + 1]!, data[at + 2]!].map((value) => {
      const channel = value / 255
      return channel <= 0.040_45 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    })
    const luminance = 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!
    counts.set(luminance, (counts.get(luminance) ?? 0) + 1)
  }
  let background = 0
  let most = 0
  for (const [luminance, count] of counts) {
    if (count > most) {
      background = luminance
      most = count
    }
  }
  return Math.max(
    ...[...counts.keys()].map(
      (ink) => (Math.max(ink, background) + 0.05) / (Math.min(ink, background) + 0.05),
    ),
  )
}

// The artwork has its own colours, which forced colors leaves alone while it replaces the background.
for (const colorScheme of ['light', 'dark'] as const) {
  test(`with forced colors the logos stand out in a ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active', colorScheme, reducedMotion: 'reduce' })
    await gotoHome(page)

    for (const part of ['monogram', 'daiane', 'fernandes', 'subtitle']) {
      const contrast = await inkContrast(page.locator(`.site-header .logo__${part}`))
      expect(contrast, `header ${part}`).toBeGreaterThan(4.5)
    }
    expect(await inkContrast(page.locator('.footer .logo')), 'footer').toBeGreaterThan(4.5)
  })
}

// Forced colors (Windows High Contrast) takes away backgrounds, gradients and shadows.
test('with forced colors the booking buttons keep an edge', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await gotoHome(page)

  const buttons = page.locator('a.button')
  await expect(buttons).not.toHaveCount(0)
  for (const button of await buttons.all()) {
    await expect(button).toHaveCSS('border-top-style', 'solid')
  }
})

test('with forced colors the rows keep their dots', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.emulateMedia({ forcedColors: 'active' })
  await gotoHome(page)

  // The dots are pseudo-elements, so only the pixels say whether they were drawn.
  const row = page.locator('#help-row')
  await page.evaluate(
    `document.querySelector('#help-row').scrollIntoView({ block: 'end', behavior: 'instant' });
    scrollBy({ top: 120, behavior: 'instant' })`,
  )
  const box = (await row.boundingBox())!
  // The strip between the two arrows, where the dots are.
  const dots = {
    x: box.x + box.width / 2 - 40,
    y: box.y + box.height + 20,
    width: 80,
    height: 30,
  }
  const drawn = await page.screenshot({ clip: dots })
  // A constructed sheet, which the page's Content Security Policy allows.
  await page.evaluate(`{
    const sheet = new CSSStyleSheet()
    sheet.replaceSync('.carousel__card::scroll-marker { visibility: hidden }')
    document.adoptedStyleSheets = [sheet]
  }`)
  expect(drawn.equals(await page.screenshot({ clip: dots }))).toBe(false)
})

// The floating button passes over the dark green sections, where a green ring alone disappears.
test('the floating button shows keyboard focus over a dark section', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await gotoHome(page)
  await page.evaluate(
    `document.querySelector('#abordagem').scrollIntoView({ block: 'start', behavior: 'instant' })`,
  )

  // A key press first, so that focus from the script counts as keyboard focus.
  await page.keyboard.press('Shift')
  const button = page.locator('.mobile-cta')
  await button.focus()

  await expect(button).toHaveCSS('box-shadow', /^rgb\(255, 247, 243\) 0px 0px 0px 4px/u)
})

// Forced colors puts an opaque backing behind text, and the large quote mark's would dim the quote.
test('with forced colors the decorative quote mark is left out', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await gotoHome(page)

  const mark = await page.evaluate(
    `getComputedStyle(document.querySelector('.review blockquote'), '::before').content`,
  )
  expect(mark).toBe('none')
})
