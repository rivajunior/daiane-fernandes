import { expect, test } from 'vite-plus/test'

import { content } from '../content/site.ts'
import { render } from '../test/render.ts'
import WhatsappButton from './WhatsappButton.astro'

test('WhatsappButton opens WhatsApp safely, marks its section and says it in the message', async () => {
  const document = await render(WhatsappButton, { section: 'closing' })
  const link = document.querySelector('a')!

  const url = new URL(link.getAttribute('href')!)
  expect(url.origin + url.pathname).toBe(`https://wa.me/${content.whatsappNumber}`)
  expect(url.searchParams.get('text')).toBe(`${content.whatsappMessage}\n\n(ref: closing)`)
  expect(link).toHaveAttribute('target', '_blank')
  expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  expect(link).toHaveAttribute('data-section', 'closing')
  expect(link).toHaveClass('button')
})

// A parent with scoped styles hands its scoping class down through `class`.
test('WhatsappButton keeps its look when a parent adds a class of its own', async () => {
  const plain = await render(WhatsappButton, { section: 'closing', class: 'astro-abc123' })
  expect(plain.querySelector('a')).toHaveClass('button', 'astro-abc123')

  const link = await render(WhatsappButton, { section: 'footer', classes: 'footer__link' })
  expect(link.querySelector('a')).toHaveClass('footer__link')
  expect(link.querySelector('a')).not.toHaveClass('button')
})
