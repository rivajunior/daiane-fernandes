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
