// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vite-plus/test'

import { content } from '~/content/site'

import { HomePage } from './HomePage'

const whatsapp = { number: '5585900000000', message: 'Olá!' }
const props = { whatsapp, year: 2026 }

test('home page has one h1 and the sections in her order', () => {
  const { container } = render(<HomePage {...props} />)

  expect(container.querySelectorAll('h1')).toHaveLength(1)
  expect(container.querySelector('h1')).toHaveTextContent(
    'Comer bem pode ser mais simples do que parece.',
  )
  expect(Array.from(container.querySelectorAll('h2'), (heading) => heading.textContent)).toEqual([
    'Sou Daiane Fernandes, nutricionista.',
    'Como posso ajudar você?',
    'Uma nutrição que se adapta à sua vida.',
    'Como funciona o acompanhamento?',
    'Cuide da sua alimentação de onde estiver.',
    'O que dizem as pessoas atendidas.',
    'Talvez você queira saber…',
    'Vamos encontrar um jeito de comer melhor que faça sentido para você?',
  ])
  expect(container.querySelector('main#conteudo')).not.toBeNull()
})

test('every WhatsApp link says where on the page it is', () => {
  const { container } = render(<HomePage {...props} />)
  const links = container.querySelectorAll<HTMLElement>('a[href^="https://wa.me/"]')

  expect(Array.from(links, (link) => link.dataset.section)).toEqual([
    'header',
    'how-it-works',
    'online',
    'closing',
    'footer',
    'mobile-bar',
  ])
})

test('the menu and in-page links all lead to a section', () => {
  const { container } = render(<HomePage {...props} />)
  const menu = screen.getByRole('navigation', { name: 'Menu principal' })

  expect(
    within(menu)
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')]),
  ).toEqual([
    ['Sobre mim', '#sobre'],
    ['Como posso ajudar', '#atendimento'],
    ['Acompanhamento', '#processo'],
    ['Avaliações', '#avaliacoes'],
    ['Dúvidas', '#duvidas'],
  ])
  // "#top" is the one anchor with no element: browsers take it as the start of the page.
  for (const link of container.querySelectorAll('a[href^="#"]:not([href="#top"])')) {
    expect(container.querySelector(link.getAttribute('href')!)).not.toBeNull()
  }
})

test('the header and footer logos lead back to the top of the page', () => {
  render(<HomePage {...props} />)
  const logos = screen.getAllByRole('link', { name: 'Daiane Fernandes, Nutricionista' })

  expect(logos.map((link) => link.getAttribute('href'))).toEqual(['#top', '#top'])
})

test('the only contact text is the Instagram handle, and the old title is gone', () => {
  const { container } = render(<HomePage {...props} />)
  const text = container.textContent

  expect(text).not.toContain('5585900000000')
  expect(text).not.toContain(content.whatsappNumber)
  expect(text.match(/@/gu)).toHaveLength(1)
  expect(text).toContain('@daianefernandes.nutri')
  expect(text).not.toMatch(/Comportamental/iu)
})

test('footer shows her registration, services and the year from the loader', () => {
  render(<HomePage {...props} year={2031} />)
  const footer = within(screen.getByRole('contentinfo'))

  const [role, legal] = footer.getAllByText('CRN-11 20771')
  expect(role).toHaveClass('crn')
  expect(legal).toHaveClass('crn')
  expect(role?.parentElement?.textContent).toBe('CRN-11 20771')
  expect(footer.getByText('Atendimento nutricional online')).toBeInTheDocument()
  expect(legal?.parentElement).toHaveTextContent(
    '© 2031 Daiane Fernandes • Nutricionista CRN-11 20771. Todos os direitos reservados.',
  )
  expect(footer.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
    'href',
    expect.stringContaining('https://wa.me/5585900000000?text='),
  )
  const instagram = footer.getByRole('link', {
    name: 'Instagram @daianefernandes.nutri (abre em nova aba)',
  })
  expect(instagram).toHaveAttribute('href', 'https://instagram.com/daianefernandes.nutri')
  expect(instagram).toHaveAttribute('target', '_blank')
  expect(instagram).toHaveAttribute('rel', 'noopener noreferrer')
})

test('footer credits the developer, with a LinkedIn link, and says AI helped', () => {
  render(<HomePage {...props} />)
  const footer = within(screen.getByRole('contentinfo'))

  const linkedin = footer.getByRole('link', { name: 'Riva Junior no LinkedIn (abre em nova aba)' })
  expect(linkedin).toHaveTextContent('Riva Junior')
  expect(linkedin.parentElement?.textContent).toBe(
    'Site desenvolvido por Riva Junior com apoio de inteligência artificial.',
  )
  expect(linkedin).toHaveAttribute('href', 'https://www.linkedin.com/in/rivajunior/')
  expect(linkedin).toHaveAttribute('target', '_blank')
  expect(linkedin).toHaveAttribute('rel', 'noopener noreferrer')
})

test('Cloudflare Web Analytics is loaded only when there is a token', () => {
  const selector = 'script[data-analytics-loader]'
  const without = render(<HomePage {...props} />)
  expect(without.container.querySelector(selector)).toBeNull()
  without.unmount()

  const { container } = render(<HomePage {...props} webAnalyticsToken="abc123" />)
  const loader = container.querySelector(selector)
  expect(loader?.textContent).toContain('https://static.cloudflareinsights.com/beacon.min.js')
  expect(loader?.textContent).toContain('abc123')
  // The loader adds the beacon later, so the markup itself must not request it.
  expect(container.querySelector('script[src]')).toBeNull()
  expect(screen.queryByRole('button', { name: /cookies/iu })).toBeNull()
})

// Safari drops list semantics from a styled-away list outside a <nav> unless the role is stated.
test('lists drawn without markers still say they are lists', () => {
  const { container } = render(<HomePage {...props} />)
  const lists = container.querySelectorAll('main ul, main ol, footer ul')

  expect(lists).toHaveLength(6)
  for (const list of lists) {
    expect(list).toHaveAttribute('role', 'list')
  }
})

test('the footer logo waits until it is near the screen', () => {
  const { container } = render(<HomePage {...props} />)

  expect(container.querySelector('footer img')).toHaveAttribute('loading', 'lazy')
})
