import { expect, test } from 'vite-plus/test'

import { splitHtml } from './measure.ts'

test('splitHtml counts inline styles, scripts and structured data apart from the markup', () => {
  const html =
    '<head><style>a{}</style><style media="x">bb{}</style></head>' +
    '<body><p>é</p><script type="module">run()</script>' +
    '<script type="application/ld+json">{}</script><script src="/a.js"></script></body>'

  expect(splitHtml(html)).toStrictEqual({
    css: 7,
    js: 5,
    data: 2,
    markup: Buffer.byteLength(html) - 14,
  })
})
