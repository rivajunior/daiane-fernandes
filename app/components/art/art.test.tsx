// @vitest-environment jsdom
import { render } from '@testing-library/react'
import { expect, test } from 'vite-plus/test'

import { Leaves } from './Leaves'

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
  (scene, count, wideOnly) => {
    const { container } = render(<Leaves scene={scene} />)

    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelectorAll('.leaves__leaf')).toHaveLength(count)
    expect(container.querySelectorAll('.leaves__leaf--wide')).toHaveLength(wideOnly)
    expect(container.querySelectorAll('[style], text')).toHaveLength(0)
  },
)
