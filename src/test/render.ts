import '@testing-library/jest-dom/vitest'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { JSDOM } from 'jsdom'

type Component = Parameters<AstroContainer['renderToString']>[0]

/** Renders an Astro component to its HTML, then parses that for the DOM queries. */
export async function render(
  component: unknown,
  props: Record<string, unknown> = {},
): Promise<Document> {
  const container = await AstroContainer.create()
  // Tests import `.astro` files, which `vp check` cannot type; the `typecheck` script can.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  const html = await container.renderToString(component as Component, { props, partial: true })
  return new JSDOM(`<!doctype html><body>${html}</body>`).window.document
}

/** Renders a whole page, head included. */
export async function renderPage(page: unknown): Promise<Document> {
  const container = await AstroContainer.create()
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  const html = await container.renderToString(page as Component, { partial: false })
  return new JSDOM(html).window.document
}
