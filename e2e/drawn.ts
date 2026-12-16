// What shows of the booking buttons that can turn into one another (app/styles/booking.css).
import type { Page } from '@playwright/test'

export async function scrollTo(page: Page, top: number): Promise<void> {
  await page.evaluate(`window.scrollTo({ top: ${top}, behavior: 'instant' })`)
}

const AROUND_THE_ENDS = {
  hero: '.hero__copy .button',
  closing: '.button[data-section="closing"]',
  standIn: '.mobile-stand-in',
  floating: '.mobile-cta',
}

// Which of those are drawn: not faded out, and reached by a tap near their top, middle or bottom, so a
// button half under the header still counts.
export async function drawn(page: Page): Promise<string[]> {
  await page.evaluate(
    'new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))',
  )
  return page.evaluate<string[]>(`Object.entries(${JSON.stringify(AROUND_THE_ENDS)})
    .filter(([, selector]) => {
      const button = document.querySelector(selector)
      if (!button) return false
      for (let node = button; node; node = node.parentElement) {
        if (getComputedStyle(node).opacity === '0') return false
      }
      const { left, top, width, height } = button.getBoundingClientRect()
      return [4, height / 2, height - 4].some(
        (down) => document.elementFromPoint(left + width / 2, top + down)?.closest('a') === button,
      )
    })
    .map(([name]) => name)`)
}

// Every scroll position in the range at which there is not exactly one of them.
export async function notOne(page: Page, from: number, to: number): Promise<string[]> {
  const caught: string[] = []
  for (let top = from; top <= to; top += 4) {
    await scrollTo(page, top)
    const now = await drawn(page)
    if (now.length !== 1) {
      caught.push(`${top}: ${now.join(' and ') || 'none'}`)
    }
  }
  return caught
}

export const outlineOf = async (page: Page, selector: string): Promise<string> =>
  page.evaluate<string>(
    `getComputedStyle(document.querySelector('${selector}').parentElement, '::before').borderTopStyle`,
  )

// How each of the four is clipped. A phone can rest between two pixels, so the switches are also held
// part of the way through, which scrolling a test browser cannot do.
export async function clipsPartWay(page: Page): Promise<string[]> {
  return page.evaluate<string[]>(`(() => {
    const travel = ['to-follow', 'to-drop']
    for (const animation of document.getAnimations()) {
      if (!animation.animationName?.startsWith('to-') || travel.includes(animation.animationName)) continue
      animation.timeline = document.timeline
      animation.effect.updateTiming({ duration: 1000, fill: 'both' })
      animation.pause()
      animation.currentTime = 500
    }
    return Object.values(${JSON.stringify(AROUND_THE_ENDS)})
      .map((selector) => getComputedStyle(document.querySelector(selector)).clipPath)
  })()`)
}

// Clipped to nothing, or not at all (the clip then reaches outwards, to keep the shadow).
export const WHOLE = /^inset\((?:50%|calc\(0% - 100px\))\)$/u
