import { expect, test } from 'vite-plus/test'

import { buildJsonLd, buildRobots } from './seo.ts'

const image = 'https://daianefernandes.ntr.br/_astro/hero.hash.jpg'

function graph(): Array<Record<string, unknown>> {
  return (buildJsonLd(image) as { '@graph': Array<Record<string, unknown>> })['@graph']
}

test('buildJsonLd describes a nutritionist in Fortaleza serving all of Brazil with a registration number and no street or email', () => {
  const practice = graph().find((node) => node['@type'] === 'Nutritionist')!

  expect(practice.name).toBe('Daiane Fernandes')
  expect(practice.url).toBe('https://daianefernandes.ntr.br')
  expect(practice.areaServed).toBe('BR')
  expect(practice.address).toStrictEqual({
    '@type': 'PostalAddress',
    addressLocality: 'Fortaleza',
    addressRegion: 'CE',
    addressCountry: 'BR',
  })
  expect(JSON.stringify(graph())).not.toMatch(/streetAddress|email|telephone/u)
  expect(practice.identifier).toBe('CRN-11 20771')
  expect(practice.sameAs).toStrictEqual(['https://instagram.com/daianefernandes.nutri'])
  expect(practice.image).toBe(image)
})

test('buildJsonLd also names Daiane as a nutritionist with her licence, linked to the practice', () => {
  const practice = graph().find((node) => node['@type'] === 'Nutritionist')!
  const person = graph().find((node) => node['@type'] === 'Person')!

  expect(person.jobTitle).toBe('Nutricionista')
  expect(person.worksFor).toStrictEqual({ '@id': practice['@id'] })
  expect(practice.employee).toStrictEqual({ '@id': person['@id'] })
  expect(person.hasCredential).toMatchObject({
    credentialCategory: 'license',
    identifier: 'CRN-11 20771',
  })
  expect(person.image).toBe(image)
})

test('robots allows everything and points at the sitemap index', () => {
  expect(buildRobots()).toBe(
    'User-agent: *\nAllow: /\n\nSitemap: https://daianefernandes.ntr.br/sitemap-index.xml\n',
  )
})
