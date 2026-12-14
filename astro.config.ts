import sitemap from '@astrojs/sitemap'
import { defineConfig, envField, fontProviders } from 'astro/config'

// Public: it appears in the page's HTML. Set the variable to nothing to build without analytics.
const analyticsToken = (
  process.env.CF_WEB_ANALYTICS_TOKEN ?? '59c1e70811094b1daab6017f7405e346'
).trim()

// Cloudflare Web Analytics: where its script comes from and where it reports to.
const beacon = analyticsToken === '' ? [] : ['https://static.cloudflareinsights.com/beacon.min.js']
const beaconReports = analyticsToken === '' ? '' : ' https://cloudflareinsights.com'

// Typed loosely: the inferred type names Astro's internals, which a composite project cannot emit.
const config: object = defineConfig({
  site: 'https://daianefernandes.ntr.br',
  integrations: [sitemap()],
  security: {
    // Astro writes the policy into each page and hashes the styles and scripts it put there.
    // What a meta tag cannot say is in public/_headers.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        `connect-src 'self'${beaconReports}`,
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'self'",
      ],
      scriptDirective: { resources: ["'self'", ...beacon] },
      styleDirective: { resources: ["'self'"] },
    },
  },
  // Keeps the scoping of component styles from adding specificity.
  scopedStyleStrategy: 'where',
  build: {
    // The page asks for no stylesheet: everything is in the HTML.
    inlineStylesheets: 'always',
  },
  vite: {
    build: {
      // Vite's "baseline widely available". Without it the minifier folds `animation-timeline` into
      // the `animation` shorthand, which browsers reject, and the scroll movement is lost.
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4'],
    },
  },
  env: {
    schema: {
      CF_WEB_ANALYTICS_TOKEN: envField.string({
        context: 'server',
        access: 'public',
        optional: true,
        default: analyticsToken,
      }),
    },
  },
  // The two variable fonts, Latin subsets limited to the weights the page uses.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Fraunces',
      cssVariable: '--font-fraunces',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/fraunces-latin-wght-normal.woff2'],
            weight: '400 500',
            style: 'normal',
            display: 'swap',
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Jost',
      cssVariable: '--font-jost',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/jost-latin-wght-normal.woff2'],
            weight: '400 500',
            style: 'normal',
            display: 'swap',
          },
        ],
      },
    },
  ],
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp',
      config: {
        avif: { quality: 55, effort: 6 },
        webp: { quality: 78, effort: 6 },
        jpeg: { quality: 78, mozjpeg: true, progressive: true },
      },
    },
  },
})

export default config
