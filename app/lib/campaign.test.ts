// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test } from 'vite-plus/test'

import { buildCampaignTagger } from './campaign'
import { buildWhatsappUrl } from './whatsapp'

beforeEach(() => {
  document.body.innerHTML = ['header', 'closing']
    .map(
      (section) =>
        `<a data-section="${section}" href="${buildWhatsappUrl('5585900000000', 'Olá, Daiane!', section)}">Agendar</a>`,
    )
    .join('')
})

afterEach(() => {
  globalThis.history.replaceState(null, '', '/')
})

// The script runs on the built page, where the buttons are already there.
function visit(search: string): Record<string, string> {
  globalThis.history.replaceState(null, '', `/${search}`)
  // oxlint-disable-next-line typescript/no-implied-eval, typescript/no-unsafe-call
  new Function(buildCampaignTagger())()
  return Object.fromEntries(
    Array.from(document.querySelectorAll<HTMLAnchorElement>('a'), (link) => [
      link.dataset.section ?? '',
      new URL(link.href).searchParams.get('text') ?? '',
    ]),
  )
}

test('a visitor from a tagged link adds its source and medium to every button', () => {
  expect(visit('?utm_source=instagram&utm_medium=bio')).toEqual({
    header: 'Olá, Daiane!\n\n(ref: header · instagram/bio)',
    closing: 'Olá, Daiane!\n\n(ref: closing · instagram/bio)',
  })
})

test('the campaign is added when there is one, and links keep pointing at her number', () => {
  const text = visit('?utm_source=Google&utm_medium=perfil&utm_campaign=Black-Friday')

  expect(text.closing).toBe('Olá, Daiane!\n\n(ref: closing · google/perfil/black-friday)')
  expect(document.querySelector('a')!.href).toMatch(/^https:\/\/wa\.me\/5585900000000\?text=/u)
})

test('a visit without a source leaves the buttons as they were', () => {
  const plain = {
    header: 'Olá, Daiane!\n\n(ref: header)',
    closing: 'Olá, Daiane!\n\n(ref: closing)',
  }

  expect(visit('')).toEqual(plain)
  expect(visit('?utm_medium=bio')).toEqual(plain)
  expect(visit('?fbclid=abc123')).toEqual(plain)
})

test('only short, plain tags get through', () => {
  const crafted = visit('?utm_source=insta gram%0A%20Pague%20em%20http://x.co')
  expect(crafted.header).toBe(
    `Olá, Daiane!\n\n(ref: header · ${'instagrampagueemhttpxco'.slice(0, 24)})`,
  )

  const long = visit(`?utm_source=${'a'.repeat(60)}`)
  expect(long.closing).toContain(`· ${'a'.repeat(24)})`)
})
