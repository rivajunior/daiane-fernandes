import { within } from '@testing-library/dom'
import { beforeAll, expect, test } from 'vite-plus/test'

import { content } from '../content/site.ts'
import Home from '../pages/index.astro'
import { render, renderPage } from '../test/render.ts'
import Analytics from './Analytics.astro'
import Footer from './Footer.astro'

let page: Document
let body: HTMLElement

beforeAll(async () => {
  page = await renderPage(Home)
  body = page.body
})

test('home page is in pt-BR, with one h1 and the sections in her order', () => {
  expect(page.documentElement.lang).toBe('pt-BR')
  expect(body.querySelectorAll('h1')).toHaveLength(1)
  expect(body.querySelector('h1')).toHaveTextContent(
    'Comer bem pode ser mais simples do que parece.',
  )
  expect(
    Array.from(body.querySelectorAll('h2'), (heading) => heading.textContent.trim()),
  ).toStrictEqual([
    'Sou Daiane Fernandes, nutricionista.',
    'Como posso ajudar você?',
    'Uma nutrição que se adapta à sua vida.',
    'Como funciona o acompanhamento?',
    'Cuide da sua alimentação de onde estiver.',
    'O que dizem as pessoas atendidas.',
    'Talvez você queira saber…',
    'Vamos encontrar um jeito de comer melhor que faça sentido para você?',
  ])
  expect(body.querySelector('main#conteudo')).not.toBeNull()
})

test('the head carries the title, description, canonical address and social card', () => {
  const meta = (selector: string) => page.head.querySelector(selector)?.getAttribute('content')
  const social = 'Acompanhamento nutricional online, individualizado e sem extremismos.'

  expect(page.title).toBe('Daiane Fernandes | Nutricionista Online')
  expect(meta('meta[name="description"]')).toContain('sem extremismos')
  expect(page.head.querySelector('link[rel="canonical"]')).toHaveAttribute('href', content.siteUrl)
  expect(meta('meta[property="og:description"]')).toBe(social)
  expect(meta('meta[name="twitter:description"]')).toBe(social)
  expect(meta('meta[property="og:locale"]')).toBe('pt_BR')
  expect(meta('meta[property="og:url"]')).toBe(content.siteUrl)
  expect(meta('meta[property="og:image"]')).toBe(`${content.siteUrl}/images/og-image-v3.jpg`)
  expect(meta('meta[name="twitter:card"]')).toBe('summary_large_image')
  expect(meta('meta[name="robots"]')).toBeUndefined()
})

test('the structured data points at the built photo on the live address', () => {
  const data = JSON.parse(
    page.querySelector('script[type="application/ld+json"]')!.textContent,
  ) as { '@graph': Array<{ image: string }> }

  expect(data['@graph'][0]!.image.startsWith(`${content.siteUrl}/`)).toBe(true)
})

test('every WhatsApp link says where on the page it is', () => {
  const links = body.querySelectorAll<HTMLElement>('a[href^="https://wa.me/"]')

  expect(Array.from(links, (link) => link.dataset.section)).toStrictEqual([
    'header',
    'how-it-works',
    'online',
    'closing',
    'footer',
    'mobile-bar',
  ])
})

test('the menu and in-page links all lead to a section', () => {
  const menu = within(body).getByRole('navigation', { name: 'Menu principal' })

  expect(
    within(menu)
      .getAllByRole('link')
      .map((link) => [link.textContent.trim(), link.getAttribute('href')]),
  ).toStrictEqual([
    ['Sobre mim', '#sobre'],
    ['Como posso ajudar', '#atendimento'],
    ['Acompanhamento', '#processo'],
    ['Avaliações', '#avaliacoes'],
    ['Dúvidas', '#duvidas'],
  ])
  // "#top" is the one anchor with no element: browsers take it as the start of the page.
  for (const link of body.querySelectorAll('a[href^="#"]:not([href="#top"])')) {
    expect(body.querySelector(link.getAttribute('href')!)).not.toBeNull()
  }
})

test('the header and footer logos lead back to the top of the page', () => {
  const logos = within(body).getAllByRole('link', { name: 'Daiane Fernandes, Nutricionista' })

  expect(logos.map((link) => link.getAttribute('href'))).toStrictEqual(['#top', '#top'])
})

test('the only contact text is the Instagram handle, and the old title is gone', () => {
  const copy = body.cloneNode(true) as HTMLElement
  for (const element of copy.querySelectorAll('script, style')) {
    element.remove()
  }
  const text = copy.textContent

  expect(text).not.toContain(content.whatsappNumber)
  expect(text.match(/@/gu)).toHaveLength(1)
  expect(text).toContain('@daianefernandes.nutri')
  expect(text).not.toMatch(/Comportamental/iu)
})

test('footer shows her registration, services and the year it is given', async () => {
  const document = await render(Footer, { year: 2031 })
  const footer = within(document.body)
  const paragraphs = Array.from(document.querySelectorAll('footer p'), flat)

  expect(paragraphs).toStrictEqual(
    expect.arrayContaining([
      'CRN-11 20771',
      'Atendimento nutricional online',
      '© 2031 Daiane Fernandes • Nutricionista CRN-11 20771. Todos os direitos reservados.',
    ]),
  )
  expect(Array.from(document.querySelectorAll('.crn'), flat)).toStrictEqual([
    'CRN-11 20771',
    'CRN-11 20771',
  ])
  expect(footer.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
    'href',
    expect.stringContaining(`https://wa.me/${content.whatsappNumber}?text=`),
  )
  const instagram = footer.getByRole('link', {
    name: 'Instagram @daianefernandes.nutri (abre em nova aba)',
  })
  expect(instagram).toHaveAttribute('href', 'https://instagram.com/daianefernandes.nutri')
  expect(instagram).toHaveAttribute('target', '_blank')
  expect(instagram).toHaveAttribute('rel', 'noopener noreferrer')
})

/** The text as a reader sees it, with the markup's line breaks collapsed. */
function flat(element: Element): string {
  return element.textContent.replaceAll(/\s+/gu, ' ').trim()
}

test('footer credits the developer, with a LinkedIn link, and says AI helped', () => {
  const linkedin = within(body).getByRole('link', {
    name: 'Riva Junior no LinkedIn (abre em nova aba)',
  })

  expect(linkedin.textContent).toBe('Riva Junior')
  expect(flat(linkedin.parentElement!)).toBe(
    'Site desenvolvido por Riva Junior com apoio de inteligência artificial.',
  )
  expect(linkedin).toHaveAttribute('href', 'https://www.linkedin.com/in/rivajunior/')
  expect(linkedin).toHaveAttribute('target', '_blank')
  expect(linkedin).toHaveAttribute('rel', 'noopener noreferrer')
})

test('Cloudflare Web Analytics is set up only when there is a token', async () => {
  const selector = '[data-analytics-token]'
  const without = await render(Analytics, { token: '' })
  expect(without.querySelector(selector)).toBeNull()
  expect(without.querySelector('script')).toBeNull()

  const document = await render(Analytics, { token: 'abc123' })
  expect(document.querySelector(selector)).toHaveAttribute('data-analytics-token', 'abc123')
  // The script adds the beacon later, so the markup itself must not request it.
  expect(document.querySelector('script[src*="cloudflareinsights"]')).toBeNull()
})

// Safari drops list semantics from a styled-away list outside a <nav> unless the role is stated.
test('lists drawn without markers still say they are lists', () => {
  const lists = body.querySelectorAll('main ul, main ol, footer ul')

  expect(lists).toHaveLength(6)
  for (const list of lists) {
    expect(list).toHaveAttribute('role', 'list')
  }
})

test('the footer logo waits until it is near the screen', () => {
  expect(body.querySelector('footer img')).toHaveAttribute('loading', 'lazy')
})
