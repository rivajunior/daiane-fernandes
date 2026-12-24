import { within } from '@testing-library/dom'
import { expect, test } from 'vite-plus/test'

import { render } from '../test/render.ts'
import Logo from './Logo.astro'
import SkipLink from './SkipLink.astro'

test('Logo is an image named after Daiane and her role, built from separately movable parts', async () => {
  const screen = within((await render(Logo)).body)

  const logo = screen.getByRole('img', { name: 'Daiane Fernandes, Nutricionista' })
  expect(
    Array.from(logo.querySelectorAll('use'), (part) => part.getAttribute('href')),
  ).toStrictEqual([
    '/logo-parts.svg#monogram',
    '/logo-parts.svg#daiane',
    '/logo-parts.svg#fernandes',
    '/logo-parts.svg#subtitle',
  ])
})

test('Logo light variant uses the cream artwork for dark backgrounds', async () => {
  const screen = within((await render(Logo, { variant: 'light' })).body)

  expect(screen.getByRole('img')).toHaveAttribute('src', '/logo-light.svg')
})

test('SkipLink targets the main content landmark', async () => {
  const screen = within((await render(SkipLink)).body)

  expect(screen.getByRole('link', { name: 'Pular para o conteúdo' })).toHaveAttribute(
    'href',
    '#conteudo',
  )
})
