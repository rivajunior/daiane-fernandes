import { useMemo } from 'react'

import { buildBeaconLoader } from '~/lib/analytics'
import { buildCampaignTagger } from '~/lib/campaign'
import type { WhatsappTarget } from '~/lib/whatsapp'

import { Footer } from './Footer'
import { Header, MobileCta } from './Header'
import { HelpAreas } from './HelpAreas'
import { Reviews } from './Reviews'
import { About, Approach, ClosingCta, Faq, Hero, HowItWorks, Online } from './sections'
import { WhatsappContext } from './WhatsappButton'

function JsonLd({ data }: { data: object }): React.ReactElement {
  const html = useMemo(() => ({ __html: JSON.stringify(data).replaceAll('<', '\\u003c') }), [data])
  return <script type="application/ld+json" dangerouslySetInnerHTML={html} />
}

/** Cloudflare Web Analytics. It stores nothing in the browser, so no consent banner. */
function Analytics({ token }: { token: string }): React.ReactElement {
  const html = useMemo(() => ({ __html: buildBeaconLoader(token) }), [token])
  return <script data-analytics-loader dangerouslySetInnerHTML={html} />
}

/** Adds the tagged link a visitor came through to what the WhatsApp buttons pre-fill. */
function CampaignTagger(): React.ReactElement {
  const html = useMemo(() => ({ __html: buildCampaignTagger() }), [])
  return <script data-campaign-tagger dangerouslySetInnerHTML={html} />
}

interface HomePageProps {
  whatsapp: WhatsappTarget
  webAnalyticsToken?: string
  year: number
  jsonLd?: object
}

export function HomePage({
  whatsapp,
  webAnalyticsToken,
  year,
  jsonLd,
}: HomePageProps): React.ReactElement {
  return (
    <WhatsappContext value={whatsapp}>
      <Header />
      <main id="conteudo">
        <Hero />
        <About />
        <HelpAreas />
        <Approach />
        <HowItWorks />
        <Online />
        <Reviews />
        <Faq />
        <ClosingCta />
      </main>
      <Footer year={year} />
      <MobileCta />
      <CampaignTagger />
      {webAnalyticsToken !== undefined && webAnalyticsToken !== '' ? (
        <Analytics token={webAnalyticsToken} />
      ) : null}
      {jsonLd ? <JsonLd data={jsonLd} /> : null}
    </WhatsappContext>
  )
}
