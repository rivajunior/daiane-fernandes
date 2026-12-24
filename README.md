# Daiane Fernandes — landing page

[![CI](https://github.com/rivajunior/daiane-fernandes/actions/workflows/ci.yml/badge.svg)](https://github.com/rivajunior/daiane-fernandes/actions/workflows/ci.yml)

The production website of Daiane Fernandes, a nutritionist who sees patients online across Brazil: a single page in Brazilian Portuguese that explains her work and sends visitors to WhatsApp to book.

**Live:** [daianefernandes.ntr.br](https://daianefernandes.ntr.br/)

> **Built twice.** This is the main version, made with [Astro](https://astro.build/), and the live site is deployed from it. The site first ran on React Router; that version is kept as a backup in [`daiane-fernandes-react-router`](https://github.com/rivajunior/daiane-fernandes-react-router). [docs/comparison.md](docs/comparison.md) measures one against the other.

![The top of the page on a desktop screen: logo, menu, headline, booking button and portrait](docs/screenshot.jpg)

## My role

Daiane wrote the page's text. I made the product, design and technical decisions, and I build and run the site.

## Highlights

- **Fast by default.** Astro prerenders the page to static files. Photos are responsive AVIF, WebP and JPEG, and the fonts are self-hosted.
- **Works without JavaScript.** Swipe rows scroll natively, `details` elements open the answers, and [CSS draws the rows' dots and arrows](src/styles/carousel.css) in browsers that support it.
- **Accessible.** Targets WCAG 2.2 AA. Playwright runs axe against the built page, and tests cover keyboard focus, reduced motion and narrow screens.
- **Strict security policy.** A Content Security Policy with no `unsafe-inline`: Astro hashes the inline scripts and styles into a meta tag, and [`public/_headers`](public/_headers) carries what a meta tag cannot.
- **Motion without a library.** The line art is SVG in the repo, animated with CSS scroll-driven animation. Tests check that text passing over a leaf stays readable.
- **Private by design.** No cookies and no cookie banner. The only third-party script is Cloudflare Web Analytics, and the page's own scripts are two small inline modules: one loads the analytics beacon, the other tags the WhatsApp buttons.
- **Checked in CI.** Dependency audit, types, lint, format, unit tests, build, end-to-end tests and Lighthouse CI, which requires 100 in all four categories.

[Design notes](docs/design.md) record the goals, what Astro replaces, the trade-offs and the rules the page must keep.

## Why Astro

The page is static and needs almost no JavaScript, so React, a Worker and a script that generates headers were upkeep without a benefit. Astro replaces all three. Visitors get the same page at the same speed: both versions score 100 in Lighthouse.

## Working with AI

I built this site with Claude Code as a coding agent, and the page footer says it was made with AI support, as the nutritionists' ethics code asks.

- **Decisions are mine.** For example: botanical line art over painted illustrations, a swipe row over tap-to-open cards, and Cloudflare Web Analytics over Google Analytics to drop the cookie banner.
- **Design before code.** Larger changes started from a written design with goals, things that would count as failure, and how to verify the result.
- **Automated checks hold the line.** Strict TypeScript and lint rules, tests in a real browser, accessibility scans and Lighthouse apply to every change, whoever wrote it.

## Run it

Install the [Vite+](https://viteplus.dev/guide/) CLI (`vp`), which provides Node and pnpm, then:

```bash
vp install
vp run dev
```

The dev server listens on `http://localhost:4321`. It never loads analytics and sends no security policy.

| Command            | Does                                                                 |
| ------------------ | -------------------------------------------------------------------- |
| `vp run dev`       | Dev server (`astro dev`)                                             |
| `vp run build`     | Production build into `dist/`                                        |
| `vp run preview`   | Build, then serve `dist/` on port 4173 with its headers and 404 page |
| `vp check`         | Format and lint, `.astro` files included (does not type check them)  |
| `vp run typecheck` | Generate Astro types, then type check, `.astro` files included       |
| `vp run test`      | Unit tests (Vitest)                                                  |
| `vp run test:e2e`  | Build, then Playwright and axe                                       |
| `vp run lhci`      | Build, then Lighthouse CI                                            |
| `vp run deploy`    | Build, then deploy to the live site ([guide](docs/deploy.md))        |

Before the first end-to-end run, install the browser with `vp exec playwright install chromium`.

## Project layout

| Path                   | Holds                                                                         |
| ---------------------- | ----------------------------------------------------------------------------- |
| `src/content/site.ts`  | All page text and contact details                                             |
| `src/pages/`           | The home page, the 404 page and `robots.txt`                                  |
| `src/layouts/`         | The document shell: head, fonts and style sheets                              |
| `src/components/`      | Page sections, swipe rows and the SVG art, with their tests                   |
| `src/scripts/`         | The two browser scripts: analytics loader and campaign tagging                |
| `src/styles/`          | Plain CSS with design tokens                                                  |
| `src/assets/`          | Photos and fonts that Astro processes                                         |
| `public/`              | Files served as they are: logos, icons, social card, `_headers`, `_redirects` |
| `scripts/`             | The static test server and the download measurement script                    |
| `e2e/`                 | Browser tests                                                                 |
| `astro.config.ts`      | Security policy, fonts, image service, sitemap and CSS targets                |
| `cloudflare.config.ts` | Cloudflare deployment settings                                                |

## Configuration

The site address (`siteUrl`), WhatsApp number (`whatsappNumber`) and professional registration (`crn`) are in `src/content/site.ts` with the rest of the page content.

The one build setting is `CF_WEB_ANALYTICS_TOKEN`, an environment variable read by `astro.config.ts` when the page is built. Setting it to an empty string in the shell builds the page without analytics and without the analytics entries in the security policy. Put it in the process environment, not in a `.env` file: Astro treats an empty value there as unset. These values are public and appear in the page HTML. The site has no secrets.

## Swapping assets

- **Logo:** the artwork is in `public/logo.svg` (green), `public/logo-light.svg` (cream, for the footer) and `public/logo-parts.svg` (the green artwork split into the pieces the header animates; keep its shapes in step with `logo.svg`, with `currentColor` fills: the colors are in `src/components/Logo.astro`). These files and the icons are cached for a day. `public/favicon.svg`, `public/apple-touch-icon.png` and the social card `public/images/og-image-v3.jpg` derive from the logo. The social card is cached for a year: rename it when it changes.
- **Photos:** `src/assets/photos/hero.jpg` and `about.jpg`. The hero photo is cropped to 4:5 and has no metadata; a better version can replace it. Astro makes the AVIF, WebP and JPEG sizes at build time, and their file names carry a content hash, so they can be cached for a year. `src/assets/photos/hero-blur.webp` is the small blur placeholder for the hero, which the build writes into the CSS.
- **Fonts:** see [`src/assets/fonts/LICENSES.md`](src/assets/fonts/LICENSES.md) for how the fonts were subset.

## Knowing where clients come from

Every WhatsApp button ends the pre-filled message with a line saying which button it was, such as `(ref: closing)`; the buttons are `header`, `mobile-bar`, `how-it-works`, `online`, `closing` and `footer`. When the visitor arrived through a link tagged with `utm_source` (and optionally `utm_medium` and `utm_campaign`), a small inline script in the page adds it: `(ref: closing · instagram/bio)`. Nothing is stored in the browser, so there is still no cookie banner. The tags are cut to 24 plain characters, so a crafted link cannot put its own wording in her chat.

Put tagged links wherever she shares the site, for example:

- Instagram bio: `https://daianefernandes.ntr.br/?utm_source=instagram&utm_medium=bio`
- Google Business Profile: `https://daianefernandes.ntr.br/?utm_source=google&utm_medium=perfil`
- A partner: `https://daianefernandes.ntr.br/?utm_source=parceiro&utm_medium=academia-x`

Cloudflare Web Analytics has no events, so it cannot count clicks on the buttons themselves; the reference line in the WhatsApp messages is the record.

## Rights

This repository is published so you can read and evaluate it. It is not open source: see [LICENSE.md](LICENSE.md). Daiane's name, photos, logo and text, and the patient reviews (published with consent), may not be reused.
