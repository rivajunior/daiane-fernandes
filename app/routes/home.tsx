import { HomePage } from '~/components/HomePage'
import { content } from '~/content/site'
import { readWebAnalyticsToken } from '~/lib/env.server'
import { buildJsonLd, buildMeta } from '~/lib/seo'
import type { WhatsappTarget } from '~/lib/whatsapp'

import type { Route } from './+types/home'

interface HomeLoaderData {
  whatsapp: WhatsappTarget
  webAnalyticsToken: string
  year: number
  jsonLd: object
}

export function loader(): HomeLoaderData {
  return {
    whatsapp: { number: content.whatsappNumber, message: content.whatsappMessage },
    webAnalyticsToken: readWebAnalyticsToken(),
    year: new Date().getFullYear(),
    jsonLd: buildJsonLd(),
  }
}

export function meta(): ReturnType<typeof buildMeta> {
  return buildMeta()
}

export default function Home({ loaderData }: Route.ComponentProps): React.ReactElement {
  return <HomePage {...loaderData} />
}
