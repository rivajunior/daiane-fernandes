import { expect, test, type Page } from '@playwright/test'

import { stubBeacon } from './support'

const SECTIONS = ['header', 'how-it-works', 'online', 'closing', 'footer', 'mobile-bar']

async function messages(page: Page): Promise<Record<string, string>> {
  const entries = await Promise.all(
    SECTIONS.map(async (section) => {
      const href = await page.locator(`a[data-section="${section}"]`).getAttribute('href')
      return [section, new URL(href!).searchParams.get('text') ?? ''] as const
    }),
  )
  return Object.fromEntries(entries)
}

// Both tests expect a silent console.
test.beforeEach(async ({ page }) => stubBeacon(page))

test('each WhatsApp button says which button it is in the message it pre-fills', async ({
  page,
}) => {
  const problems: string[] = []
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) {
      problems.push(message.text())
    }
  })
  await page.goto('/')

  const text = await messages(page)
  for (const section of SECTIONS) {
    expect(text[section]).toMatch(new RegExp(String.raw`\n\n\(ref: ${section}\)$`, 'u'))
  }
  expect(problems).toEqual([])
})

test('a visitor from a tagged link also gets its source and medium in the message', async ({
  page,
}) => {
  const problems: string[] = []
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) {
      problems.push(message.text())
    }
  })
  await page.goto('/?utm_source=instagram&utm_medium=bio')

  const text = await messages(page)
  for (const section of SECTIONS) {
    expect(text[section]).toMatch(new RegExp(String.raw`\(ref: ${section} · instagram/bio\)$`, 'u'))
  }
  // The tag does not change what the visitor sees or leave anything behind in the browser.
  expect(await page.evaluate('localStorage.length + sessionStorage.length')).toBe(0)
  expect(await page.evaluate('document.cookie')).toBe('')
  expect(problems).toEqual([])
})
