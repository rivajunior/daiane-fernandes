import { within } from '@testing-library/dom'
import { expect, test } from 'vite-plus/test'

import NotFound from '../pages/404.astro'
import { renderPage } from '../test/render.ts'

test('the 404 page leads back to the home page', async () => {
  const { body } = await renderPage(NotFound)

  expect(within(body).getByRole('link', { name: 'Voltar para a página inicial' })).toHaveAttribute(
    'href',
    '/',
  )
})
