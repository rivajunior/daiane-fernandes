// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vite-plus/test'

import { WhatsappButton, WhatsappContext } from './WhatsappButton'

const target = { number: '5585900000000', message: 'Olá!' }

test('WhatsappButton opens WhatsApp safely, marks its section and says it in the message', () => {
  render(
    <WhatsappContext value={target}>
      <WhatsappButton section="closing">Começar meu acompanhamento</WhatsappButton>
    </WhatsappContext>,
  )

  const link = screen.getByRole('link', { name: /Começar meu acompanhamento/u })
  const url = new URL(link.getAttribute('href')!)
  expect(url.origin + url.pathname).toBe('https://wa.me/5585900000000')
  expect(url.searchParams.get('text')).toBe('Olá!\n\n(ref: closing)')
  expect(link).toHaveAttribute('target', '_blank')
  expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  expect(link).toHaveAttribute('data-section', 'closing')
})
