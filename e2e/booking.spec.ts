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
    await expect(bar).toBeHidden()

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
