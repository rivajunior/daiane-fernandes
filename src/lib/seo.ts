import { content } from '../content/site.ts'

export function buildJsonLd(imageUrl: string): object {
  const { siteUrl } = content
  const personId = `${siteUrl}/#daiane`
  const practiceId = `${siteUrl}/#consultorio`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Nutritionist',
        '@id': practiceId,
        name: content.name,
        description: content.meta.description,
        url: siteUrl,
        image: imageUrl,
        areaServed: 'BR',
        availableLanguage: 'pt-BR',
        address: {
          '@type': 'PostalAddress',
          addressLocality: content.city,
          addressRegion: content.state,
          addressCountry: 'BR',
        },
        identifier: content.crn,
        sameAs: [content.instagram.url],
        employee: { '@id': personId },
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: content.name,
        jobTitle: content.role,
        url: siteUrl,
        image: imageUrl,
        knowsLanguage: 'pt-BR',
        worksFor: { '@id': practiceId },
        hasCredential: {
          '@type': 'EducationalOccupationalCredential',
          credentialCategory: 'license',
          name: content.crn,
          identifier: content.crn,
          recognizedBy: {
            '@type': 'Organization',
            name: 'Conselho Regional de Nutricionistas da 11ª Região',
          },
        },
        sameAs: [content.instagram.url],
      },
    ],
  }
}

export function buildRobots(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${content.siteUrl}/sitemap-index.xml\n`
}
