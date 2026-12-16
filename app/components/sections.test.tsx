// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vite-plus/test'

import { content } from '~/content/site'

import { About, Approach, ClosingCta, Faq, Hero, HowItWorks, Online } from './sections'
import { WhatsappContext } from './WhatsappButton'

const whatsapp = { number: '5585900000000', message: 'Olá!' }

// A link only has the link role with an address, which the page provides through context.
function renderSection(section: React.ReactElement) {
  return render(<WhatsappContext value={whatsapp}>{section}</WhatsappContext>)
}

test('hero button scrolls to the closing section', () => {
  renderSection(<Hero />)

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
  expect(screen.getByRole('img', { name: 'Daiane Fernandes, nutricionista' })).toBeInTheDocument()
})

test('about shows her new photo with a caption, three paragraphs and a link to the process', () => {
  const { container } = renderSection(<About />)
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

test('approach shows her four values with their texts, nothing to open', () => {
  const { container } = renderSection(<Approach />)
  const values = container.querySelectorAll('.plate__values li')

  expect(content.approach.items.map((item) => item.label)).toEqual([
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

test('each step keeps its text and shows a plant with one more leaf', () => {
  const { container } = renderSection(<HowItWorks />)
  const steps = container.querySelectorAll('.steps li')

  expect(Array.from(steps, (step) => step.querySelector('h3')?.textContent)).toEqual([
    'Primeira consulta',
    'Planejamento alimentar',
    'Acompanhamento',
  ])
  expect(Array.from(steps, (step) => step.querySelectorAll('.art__leaf').length)).toEqual([1, 2, 3])
  for (const [index, step] of content.howItWorks.steps.entries()) {
    expect(steps[index]).toHaveTextContent(step.text)
  }
  expect(container.querySelectorAll('.art__stem[pathLength="1"]')).toHaveLength(3)
  expect(screen.getByRole('link', { name: 'Agendar primeira consulta' })).toBeInTheDocument()
  expect(container.querySelectorAll('[style], svg text')).toHaveLength(0)
})

test('online care is illustrated by a decorative video call with a growing plant', () => {
  const { container } = renderSection(<Online />)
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

test('all the questions start closed and keep their answers in the page', () => {
  const { container } = renderSection(<Faq />)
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

test('closing shows two stems, the booking button and the line under it', () => {
  const { container } = renderSection(<ClosingCta />)

  expect(container.querySelector('section')).toHaveAttribute('id', 'contato')
  expect(container.querySelectorAll('.stems .art__stem[pathLength="1"]')).toHaveLength(2)
  expect(screen.getByRole('link', { name: 'Agendar consulta' })).toHaveAttribute(
    'data-section',
    'closing',
  )
  expect(screen.getByText('Atendimento online • Agendamento pelo WhatsApp')).toBeInTheDocument()
  expect(container.querySelectorAll('[style], svg text')).toHaveLength(0)
})
