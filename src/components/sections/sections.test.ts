import { within } from '@testing-library/dom'
import { expect, test } from 'vite-plus/test'

import { content } from '../../content/site.ts'
import { render } from '../../test/render.ts'
import About from './About.astro'
import Approach from './Approach.astro'
import ClosingCta from './ClosingCta.astro'
import Faq from './Faq.astro'
import Hero from './Hero.astro'
import HowItWorks from './HowItWorks.astro'
import Online from './Online.astro'

async function renderSection(section: unknown) {
  const container = (await render(section)).body
  return { container, screen: within(container) }
}

test('hero button scrolls to the closing section', async () => {
  const { screen } = await renderSection(Hero)

  expect(screen.getByRole('link', { name: 'Quero cuidar da minha alimentação' })).toHaveAttribute(
    'href',
    '#contato',
  )
  const crn = screen.getByText('CRN-11 20771')
  expect(crn).toHaveClass('crn')
  expect(crn.parentElement).toHaveTextContent('Nutricionista • CRN-11 20771 • atendimento online')
  expect(
    screen.getByText('Orientações que respeitam sua rotina e suas escolhas.'),
  ).toBeInTheDocument()
  const photo = screen.getByRole('img', { name: 'Daiane Fernandes, nutricionista' })
  expect(photo).toHaveAttribute('width', '880')
  expect(photo).toHaveAttribute('height', '1100')
  expect(photo).toHaveAttribute('loading', 'eager')
  expect(photo).toHaveAttribute('fetchpriority', 'high')
})

test('about shows her new photo with a caption, three paragraphs and a link to the process', async () => {
  const { container, screen } = await renderSection(About)
  const photo = screen.getByRole('img', {
    name: 'Daiane Fernandes sorrindo, sentada em um ambiente claro e acolhedor',
  })

  expect(photo).toHaveAttribute('loading', 'lazy')
  expect(photo).toHaveAttribute('width', '640')
  expect(photo).toHaveAttribute('height', '700')
  expect(container.querySelector('figcaption')).toBeInTheDocument()
  for (const paragraph of content.about.paragraphs) {
    expect(screen.getByText(paragraph)).toBeInTheDocument()
  }
  expect(screen.getByRole('link', { name: 'Conheça meu acompanhamento' })).toHaveAttribute(
    'href',
    '#processo',
  )
})

test('approach shows her four values with their texts, nothing to open', async () => {
  const { container } = await renderSection(Approach)
  const values = container.querySelectorAll('.plate__values li')

  expect(content.approach.items.map((item) => item.label)).toStrictEqual([
    'Individualidade',
    'Ciência',
    'Flexibilidade',
    'Autonomia',
  ])
  expect(values).toHaveLength(4)
  for (const [index, item] of content.approach.items.entries()) {
    expect(values[index]!.querySelector('h3')).toHaveTextContent(item.label)
    expect(values[index]!.querySelector('p')).toHaveTextContent(item.text)
  }
  expect(container.querySelector('details, summary')).toBeNull()
})

test('each step keeps its text and shows a plant with one more leaf', async () => {
  const { container, screen } = await renderSection(HowItWorks)
  const steps = container.querySelectorAll('.steps li')

  expect(Array.from(steps, (step) => step.querySelector('h3')?.textContent)).toStrictEqual([
    'Primeira consulta',
    'Planejamento alimentar',
    'Acompanhamento',
  ])
  expect(Array.from(steps, (step) => step.querySelectorAll('.art__leaf').length)).toStrictEqual([
    1, 2, 3,
  ])
  for (const [index, step] of content.howItWorks.steps.entries()) {
    expect(steps[index]).toHaveTextContent(step.text)
  }
  expect(container.querySelectorAll('.art__stem[pathLength="1"]')).toHaveLength(3)
  expect(screen.getByRole('link', { name: 'Agendar primeira consulta' })).toBeInTheDocument()
  expect(container.querySelectorAll('[style], svg text')).toHaveLength(0)
})

test('online care is illustrated by a decorative video call with a growing plant', async () => {
  const { container, screen } = await renderSection(Online)
  const art = container.querySelector('.online__art svg.online-call')!

  expect(art).toHaveAttribute('aria-hidden', 'true')
  expect(art).toHaveAttribute('viewBox', '0 0 220 138')
  expect(art.querySelectorAll('.art__stem[pathLength="1"]')).toHaveLength(3)
  expect(art.querySelectorAll('.art__leaf')).toHaveLength(4)
  for (const paragraph of content.online.paragraphs) {
    expect(screen.getByText(paragraph)).toBeInTheDocument()
  }
  expect(screen.getByRole('link', { name: 'Saiba como agendar' })).toHaveAttribute(
    'data-section',
    'online',
  )
  expect(container.querySelectorAll('[style], svg text, img')).toHaveLength(0)
})

test('all the questions start closed and keep their answers in the page', async () => {
  const { container } = await renderSection(Faq)
  const questions = container.querySelectorAll<HTMLDetailsElement>('details')

  expect(questions).toHaveLength(6)
  for (const [index, item] of content.faq.items.entries()) {
    expect(questions[index]).not.toHaveAttribute('open')
    // No group: opening one must not close another and move the page under the reader.
    expect(questions[index]).not.toHaveAttribute('name')
    expect(questions[index]!.querySelector('summary')).toHaveTextContent(item.question)
    expect(questions[index]).toHaveTextContent(item.answer)
  }
})

test('closing shows two stems, the booking button and the line under it', async () => {
  const { container, screen } = await renderSection(ClosingCta)

  expect(container.querySelector('section')).toHaveAttribute('id', 'contato')
  expect(container.querySelectorAll('.stems .art__stem[pathLength="1"]')).toHaveLength(2)
  expect(screen.getByRole('link', { name: 'Agendar consulta' })).toHaveAttribute(
    'data-section',
    'closing',
  )
  expect(screen.getByText('Atendimento online • Agendamento pelo WhatsApp')).toBeInTheDocument()
  expect(container.querySelectorAll('[style], svg text')).toHaveLength(0)
})
