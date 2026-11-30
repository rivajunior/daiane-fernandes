import { AxeBuilder } from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

import { gotoHome } from './support'

const HEIGHT = 800

interface Box {
  x: number
  y: number
  width: number
  height: number
}

function intersects(a: Box, b: Box, tolerance: number): boolean {
  return (
    a.x < b.x + b.width - tolerance &&
    b.x < a.x + a.width - tolerance &&
    a.y < b.y + b.height - tolerance &&
    b.y < a.y + a.height - tolerance
  )
}

async function scrollTo(page: Page, top: number) {
  await page.evaluate(`window.scrollTo({ top: ${top}, behavior: 'instant' })`)
  // Two frames, so scroll-driven animations have caught up.
  await page.evaluate(
    'new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))',
  )
}

// For the current scroll position: every place where a leaf passes behind text, and the ones where
// the text would no longer meet WCAG AA contrast against the leaf's strongest color.
const TEXT_OVER_LEAVES = `(() => {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const rgba = (color) => {
    context.clearRect(0, 0, 1, 1)
    context.fillStyle = color
    context.fillRect(0, 0, 1, 1)
    return Array.from(context.getImageData(0, 0, 1, 1).data)
  }
  const luminance = (color) => {
    const [r, g, b] = color.slice(0, 3).map((value) => {
      const part = value / 255
      return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const contrast = (one, two) => {
    const [high, low] = [luminance(one), luminance(two)].sort((a, b) => b - a)
    return (high + 0.05) / (low + 0.05)
  }
  const touches = (a, b) => a.left < b.right - 2 && b.left < a.right - 2 &&
    a.top < b.bottom - 2 && b.top < a.bottom - 2
  const onScreen = (box) => box.width > 0 && box.bottom > 0 && box.top < innerHeight

  // Each run of text, and the big step numbers, which CSS draws.
  const texts = []
  const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode
    if (!node.textContent.trim()) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    const style = getComputedStyle(node.parentElement)
    for (const box of range.getClientRects()) {
      texts.push({ element: node.parentElement, box, style, name: node.textContent.trim().slice(0, 30) })
    }
  }
  for (const [index, step] of document.querySelectorAll('.steps li').entries()) {
    const style = getComputedStyle(step, '::before')
    const { left, top } = step.getBoundingClientRect()
    const size = parseFloat(style.fontSize)
    const box = { left, top, right: left + size, bottom: top + size, width: size, height: size }
    texts.push({ element: step, box, style, name: 'step number ' + (index + 1) })
  }

  let seen = 0
  const faint = []
  for (const section of document.querySelectorAll('main .has-leaves')) {
    const leaves = Array.from(section.querySelectorAll('.leaves__leaf'))
      .map((leaf) => ({ leaf, box: leaf.getBoundingClientRect() }))
      .filter(({ box }) => onScreen(box))
    seen += leaves.length
    for (const { element, box, style, name } of texts) {
      if (!section.contains(element) || !onScreen(box)) continue
      // A card or button with its own background hides the leaf behind it.
      let hidden = false
      for (let node = element; node !== section; node = node.parentElement) {
        if (rgba(getComputedStyle(node).backgroundColor)[3] === 255) hidden = true
      }
      if (hidden) continue
      let page = section
      while (rgba(getComputedStyle(page).backgroundColor)[3] !== 255) page = page.parentElement
      let behind = rgba(getComputedStyle(page).backgroundColor)
      // Leaves that overlap each other add up.
      for (const { leaf, box: area } of leaves) {
        if (!touches(box, area)) continue
        const { backgroundImage, opacity } = getComputedStyle(leaf)
        const fill = rgba(decodeURIComponent(backgroundImage).match(/fill='(#[0-9a-f]{6})'/)[1])
        behind = behind.map((value, i) => value + (fill[i] - value) * Number(opacity))
      }
      const large = parseFloat(style.fontSize) >= 24
      const ratio = contrast(rgba(style.color), behind)
      if (ratio < (large ? 3 : 4.5)) faint.push(name + ': ' + ratio.toFixed(2))
    }
  }
  return { seen, faint }
})()`

interface LeafReport {
  seen: number
  faint: string[]
}

for (const width of [320, 412, 768, 1280, 1920]) {
  test(`at ${width}px text over leaves stays readable and the page never scrolls sideways`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.setViewportSize({ width, height: HEIGHT })
    await gotoHome(page)

    const height = Number(await page.evaluate('document.documentElement.scrollHeight'))
    let leavesSeen = 0
    for (let top = 0; top < height; top += 100) {
      await scrollTo(page, top)
      const { seen, faint } = await page.evaluate<LeafReport>(TEXT_OVER_LEAVES)
      leavesSeen += seen
      expect(faint, `at scroll ${top}`).toEqual([])
      expect(await page.evaluate('document.documentElement.scrollWidth')).toBeLessThanOrEqual(width)
    }
    // Guards against the check passing because there is nothing to check.
    expect(leavesSeen).toBeGreaterThan(0)
  })
}

test('every section has leaves, painted behind its content and out of reach of the pointer', async ({
  page,
}) => {
  await gotoHome(page)

  const layers = await page.evaluate(`
    Array.from(document.querySelectorAll('main .leaves'), (layer) => [
      getComputedStyle(layer).zIndex,
      getComputedStyle(layer).pointerEvents,
      getComputedStyle(layer.closest('section')).isolation,
    ].join(' '))
  `)
  const sections = await page.locator('main section').count()
  expect(layers).toEqual(Array.from({ length: sections }, () => '-1 none isolate'))
})

test('phones show fewer leaves', async ({ page }) => {
  const shown = async (width: number) => {
    await page.setViewportSize({ width, height: HEIGHT })
    await gotoHome(page)
    return page.locator('.leaves__leaf:visible').count()
  }

  expect(await shown(1280)).toBeGreaterThan(await shown(412))
})

for (const width of [320, 412, 1280]) {
  test(`at ${width}px an open answer never overlaps the plate and axe passes`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height: HEIGHT })
    await gotoHome(page)

    const questions = page.locator('details[name="approach"]')
    await expect(questions).toHaveCount(4)
    for (const question of await questions.all()) {
      await question.locator('summary').click()
      await expect(page.locator('details[name="approach"][open]')).toHaveCount(1)
      const answer = (await question.locator('p').boundingBox())!
      const plate = (await page.locator('.plate__art').boundingBox())!
      expect(intersects(answer, plate, 0)).toBe(false)
    }

    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
  })
}

test('questions open one at a time and pass axe', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await gotoHome(page)

  const questions = page.locator('details[name="faq"]')
  await expect(questions).toHaveCount(5)
  for (const question of await questions.all()) {
    await question.locator('summary').click()
    await expect(page.locator('details[name="faq"][open]')).toHaveCount(1)
    await expect(question.locator('p')).toBeVisible()
  }

  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations).toEqual([])
})

for (const width of [320, 1280]) {
  test(`at ${width}px no leaf is cut off by its drawing`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height: HEIGHT })
    await gotoHome(page)

    const clipped = await page.evaluate(`
      Array.from(document.querySelectorAll('main svg.art .art__leaf'), (leaf) => {
        const inner = leaf.getBoundingClientRect()
        const outer = leaf.ownerSVGElement.getBoundingClientRect()
        const inside = inner.left >= outer.left - 0.5 && inner.right <= outer.right + 0.5 &&
          inner.top >= outer.top - 0.5 && inner.bottom <= outer.bottom + 0.5
        return inside ? null : leaf.ownerSVGElement.getAttribute('class')
      }).filter(Boolean)
    `)
    expect(clipped).toEqual([])
  })
}
