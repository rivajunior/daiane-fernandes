import { expect, test } from 'vite-plus/test'

import { buildJsonLd, buildMeta, buildRobots, buildSitemap } from './seo'

test('buildJsonLd describes a nutritionist in Fortaleza serving all of Brazil with a registration number and no street or email', () => {
  const jsonLd = buildJsonLd() as { '@graph': Array<Record<string, unknown>> }
  const practice = jsonLd['@graph'].find((node) => node['@type'] === 'Nutritionist')!

  expect(practice.name).toBe('Daiane Fernandes')
  expect(practice.url).toBe('https://daianefernandes.ntr.br')
  expect(practice.areaServed).toBe('BR')
  expect(practice.address).toEqual({
    '@type': 'PostalAddress',
    addressLocality: 'Fortaleza',
    addressRegion: 'CE',
    addressCountry: 'BR',
  })
  expect(JSON.stringify(jsonLd)).not.toMatch(/streetAddress|email|telephone/u)
  expect(practice.identifier).toBe('CRN-11 20771')
  expect(practice.sameAs).toEqual(['https://instagram.com/daianefernandes.nutri'])
})

test('buildJsonLd also names Daiane as a nutritionist with her licence, linked to the practice', () => {
  const jsonLd = buildJsonLd() as { '@graph': Array<Record<string, unknown>> }
  const practice = jsonLd['@graph'].find((node) => node['@type'] === 'Nutritionist')!
  const person = jsonLd['@graph'].find((node) => node['@type'] === 'Person')!

  expect(person.jobTitle).toBe('Nutricionista')
  expect(person.worksFor).toEqual({ '@id': practice['@id'] })
  expect(practice.employee).toEqual({ '@id': person['@id'] })
  expect(person.hasCredential).toMatchObject({
    credentialCategory: 'license',
    identifier: 'CRN-11 20771',
  })
})

test('buildMeta sets title, description, canonical and Open Graph for pt-BR', () => {
  const meta = buildMeta()
  const find = (key: string, value: string) =>
    meta.find((entry) => entry[key] === value) as unknown as Record<string, string>

  expect(meta).toContainEqual({ title: 'Daiane Fernandes | Nutricionista Online' })
  expect(find('name', 'description').content).toContain('sem extremismos')
  const social = 'Acompanhamento nutricional online, individualizado e sem extremismos.'
  expect(find('property', 'og:description').content).toBe(social)
  expect(find('name', 'twitter:description').content).toBe(social)
  expect(find('tagName', 'link')).toMatchObject({
    rel: 'canonical',
    href: 'https://daianefernandes.ntr.br',
  })
  expect(find('property', 'og:locale').content).toBe('pt_BR')
  expect(find('property', 'og:url').content).toBe('https://daianefernandes.ntr.br')
  expect(find('property', 'og:image').content).toBe(
    'https://daianefernandes.ntr.br/images/og-image-v3.jpg',
  )
  expect(find('name', 'twitter:card').content).toBe('summary_large_image')
  expect(find('name', 'robots')).toBeUndefined()
})

test('sitemap lists the home page and robots allows everything pointing at the sitemap', () => {
  expect(buildSitemap()).toBe(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://daianefernandes.ntr.br</loc></url>\n</urlset>\n',
  )
  expect(buildRobots()).toBe(
    'User-agent: *\nAllow: /\n\nSitemap: https://daianefernandes.ntr.br/sitemap.xml\n',
  )
})
