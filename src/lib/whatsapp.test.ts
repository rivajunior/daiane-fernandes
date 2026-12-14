import { expect, test } from 'vite-plus/test'

import { buildWhatsappUrl } from './whatsapp.ts'

test('buildWhatsappUrl encodes the pre-filled message', () => {
  expect(buildWhatsappUrl('5585900000000', 'Olá, tudo bem?')).toBe(
    'https://wa.me/5585900000000?text=Ol%C3%A1%2C%20tudo%20bem%3F',
  )
})

test('buildWhatsappUrl adds a line saying which button the message came from', () => {
  const url = new URL(buildWhatsappUrl('5585900000000', 'Olá!', 'closing'))

  expect(url.searchParams.get('text')).toBe('Olá!\n\n(ref: closing)')
})
