import { expect, test } from 'vite-plus/test'

import { render } from '../../test/render.ts'
import Leaves from './Leaves.astro'

test.each([
  ['hero', 10, 4],
  ['about', 5, 2],
  ['help', 5, 1],
  ['approach', 6, 2],
  ['how', 4, 1],
  ['online', 4, 2],
  ['reviews', 4, 1],
  ['faq', 5, 1],
  ['closing', 6, 1],
] as const)(
  '%s leaves are decorative, without inline styles, and fewer on phones',
  async (scene, count, wideOnly) => {
    const document = await render(Leaves, { scene })

    expect(document.body.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    expect(document.querySelectorAll('.leaves__leaf')).toHaveLength(count)
    expect(document.querySelectorAll('.leaves__leaf--wide')).toHaveLength(wideOnly)
    expect(document.querySelectorAll('[style], text')).toHaveLength(0)
  },
)
