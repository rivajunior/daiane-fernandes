# Comparison with the React Router build

> **Outcome:** on 2026-12-24 the Astro version became the main one and replaced React Router on the live site. This page records the measurements from before that. In them, "the original" is the React Router version, now a backup in [`daiane-fernandes-react-router`](https://github.com/rivajunior/daiane-fernandes-react-router), "this copy" is this repository, then called `daiane-fernandes-astro`, and "the live site" is the React Router build that was live at the time.

The same page, built twice: `daiane-fernandes-react-router` (React Router 8, a Cloudflare Worker that serves prerendered files) and this repository (Astro 7, static files only). Everything below was measured on one machine, on the same day, from clean clones of both repositories: the original at its commit `aea69d3`, this copy at `60b63c1`. Both repositories have changed since, and nothing here was measured again. Nothing here is an estimate.

## Summary

- The page is the same: same text, sections, look, movement and behaviour. Screenshots and computed styles match, apart from the differences listed under [What differs on purpose](#what-differs-on-purpose).
- Lighthouse scores 100 in all four categories for both, with the same LCP and no layout shift.
- By the byte counts of `scripts/measure.ts`, the Astro build sends about 2.3 KB more: 1.6 KB more HTML (its markup and inline CSS are larger) and 0.8 KB more image data. Lighthouse reports the opposite, 1.4 KB less in total. The two load the page differently (Lighthouse does not scroll, `measure.ts` does), and I did not establish which difference explains the gap.
- The source is about 5% shorter in Astro (7,393 lines against 7,827). It has no Worker, header generator, photo script or React, but its components are longer because they carry their own styles.
- A cold build takes longer in Astro (6 s against 2 s) because it encodes the photos during the build; the original encodes them once, by hand, with a separate script.

## Built page

Measured with `scripts/measure.ts` (a phone, Pixel 7, loads the page and scrolls to the end so lazy images load; Cloudflare's analytics script is blocked in both) and with Lighthouse CI (three runs each with `lhci autorun`, the same `lighthouserc.json` and the default settings).

|                                 | React Router    | Astro           |
| ------------------------------- | --------------- | --------------- |
| Lighthouse, 3 runs              | 100 in all four | 100 in all four |
| LCP / CLS                       | 1.28 s / 0      | 1.28 s / 0      |
| Total bytes (Lighthouse)        | 128,324         | 126,943         |
| HTML transferred                | 15,894          | 17,449          |
| Images transferred (4 requests) | 80,458          | 81,235          |
| Fonts transferred (2 requests)  | 41,490          | 41,490          |
| Inline CSS, raw                 | 37,152          | 42,832          |
| Markup, raw                     | 36,115          | 42,279          |
| Inline script, raw              | 1,030           | 1,027           |
| Structured data, raw            | 1,342           | 1,352           |
| Stylesheet requests             | 0               | 0               |

"Transferred" is the body size on the wire (brotli for text). "Raw" is the size of that part of the HTML before compression.

Why the numbers differ:

- **Markup is 6 KB larger.** Astro's scoped styles put an `astro-*` class on every element that a component styles, and its Picture component writes its own `srcset` markup.
- **CSS is 5.7 KB larger.** Each component's styles are scoped with `:where(.astro-*)`, which repeats a class in every selector. Compressed, the difference is small, which is why the document grows by 1.6 KB and not by 11.
- **Images are 0.8 KB larger.** Astro encodes with sharp at quality settings set in `astro.config.ts` (AVIF 55, WebP 78, JPEG 78); the original used its own presets.
- **Fonts are identical.** Both ship the same two subset files.
- **Script is the same size.** Both pages carry the two small inline modules, the analytics loader and the campaign tagger.

## Build time

Wall-clock on one laptop, `vp run build`, three runs each (two for the original, whose runs differed by 0.2 s).

|                                              | React Router | Astro        |
| -------------------------------------------- | ------------ | ------------ |
| Cold (build output and caches deleted first) | 2.3 to 2.5 s | 5.9 to 6.0 s |
| Warm (nothing changed)                       | 1.7 s        | 1.1 to 1.2 s |

For Astro, cold means `node_modules/.astro`, `.astro` and `dist` deleted first. The original's cold run deleted its build output, `.react-router` and the Vite caches.

The two builds do not do the same work. This copy encodes the photos (AVIF, WebP and JPEG at several widths) during the build, and keeps the result in `node_modules/.astro` for the next one. The original has its photos committed, made once by `scripts/generate-photos.ts`; running that script for the hero photo took 6.1 s. Counting the script, a first build from a new hero photo is about 8.4 s for the original (2.3 s plus 6.1 s), against 6 s here for both photos.

## Source

Lines in tracked files, counted with `wc -l`, excluding images, fonts, SVG, the lockfile, licences and the documentation (the two repositories document different things).

| Kind                                                                                                                           | React Router | Astro |
| ------------------------------------------------------------------------------------------------------------------------------ | -----------: | ----: |
| Components (`.tsx` / `.astro`, including scoped styles)                                                                        |        1,069 | 2,014 |
| Global CSS                                                                                                                     |        2,574 | 1,534 |
| Components plus CSS                                                                                                            |        3,643 | 3,548 |
| Other TypeScript in the app (`lib`, `scripts`, routes, headers)                                                                |          258 |   137 |
| Content (`site.ts`)                                                                                                            |          261 |   261 |
| Unit tests                                                                                                                     |          742 |   721 |
| End-to-end tests                                                                                                               |        1,841 | 1,911 |
| Build and tooling scripts                                                                                                      |          217 |   168 |
| Config (every other tracked text file, such as `package.json`, `tsconfig*`, `vite.config.ts`, CI, editor and framework config) |          865 |   647 |
| Total                                                                                                                          |        7,827 | 7,393 |

- The styles of `sections.css`, `leaves.css` and `logo.css` moved into the components that use them, which is why `.astro` files are about twice the length of the `.tsx` files and the global CSS is 40% shorter. Taken together they are almost the same size.
- The original's `app/headers.ts`, `app/inline-script-hashes.ts` and `scripts/generate-headers.ts` (and the unit tests for them) are replaced by Astro's `security.csp` and a 29-line `public/_headers`.
- The original's `workers/app.ts`, `app/lib/env.server.ts` and the sitemap route have no counterpart: there is no Worker, `astro:env` reads the analytics token and `@astrojs/sitemap` writes the sitemap.
- The end-to-end suite is the original's, with one new spec for the security policy and the 404 page (the original covered its headers with unit tests) and one edited assertion in `home.spec.ts` (the page has two Astro scripts, the original marked its scripts with attributes).

## File map

| React Router (`daiane-fernandes-react-router`)                                                     | Astro (this repository)                                                                                                 |
| -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `app/root.tsx` (document shell, head, fonts, error boundary)                                       | `src/layouts/BaseLayout.astro`, `src/pages/404.astro`, `src/components/Seo.astro`                                       |
| `app/routes/home.tsx`, `app/components/HomePage.tsx`                                               | `src/pages/index.astro`                                                                                                 |
| `app/routes/robots[.]txt.ts`                                                                       | `src/pages/robots.txt.ts`                                                                                               |
| `app/routes/sitemap[.]xml.ts`                                                                      | `@astrojs/sitemap`, writes `sitemap-index.xml`                                                                          |
| `app/routes.ts`, `react-router.config.ts`                                                          | Astro's file-based routing, `astro.config.ts`                                                                           |
| `app/components/sections.tsx` (Hero, About, Values, Approach, HowItWorks, Online, Faq, ClosingCta) | `src/components/sections/*.astro`, one file per section                                                                 |
| `app/components/HelpAreas.tsx`, `Reviews.tsx`                                                      | `src/components/sections/HelpAreas.astro`, `Reviews.astro`                                                              |
| `app/components/CardRow.tsx`                                                                       | `src/components/CardRow.astro`, `RowCard.astro`                                                                         |
| `app/components/Header.tsx` (header and mobile bar)                                                | `src/components/Header.astro`, `MobileCta.astro`                                                                        |
| `app/components/Footer.tsx`, `SkipLink.tsx`                                                        | `src/components/Footer.astro`, `SkipLink.astro`                                                                         |
| `app/components/Logo.tsx`, `app/styles/logo.css`                                                   | `src/components/Logo.astro` (styles inside)                                                                             |
| `app/components/WhatsappButton.tsx` and `WhatsappContext`                                          | `src/components/WhatsappButton.astro`; components import the content directly                                           |
| `app/components/art/*.tsx`                                                                         | `src/components/art/*.astro` (`Leaf.tsx` becomes `LeafShape.astro`)                                                     |
| `Analytics` and `CampaignTagger` inside `HomePage.tsx`, scripts built as strings                   | `src/components/Analytics.astro`, `BeaconLoader.astro`, `CampaignTagger.astro` with `src/scripts/*.ts` bundled by Astro |
| `app/lib/analytics.ts`, `campaign.ts`                                                              | `src/scripts/analytics.ts`, `campaign.ts`                                                                               |
| `app/lib/seo.ts`, `whatsapp.ts`                                                                    | `src/lib/seo.ts`, `whatsapp.ts`                                                                                         |
| `app/lib/env.server.ts`                                                                            | `astro:env` schema in `astro.config.ts`                                                                                 |
| `app/content/site.ts`                                                                              | `src/content/site.ts` (same text)                                                                                       |
| `app/styles/main.css` and the sheets it imports                                                    | `src/styles/*.css` for tokens, base and rules that cross components; the rest in component `<style>` blocks             |
| `app/headers.ts`, `inline-script-hashes.ts`, `scripts/generate-headers.ts`                         | `security.csp` in `astro.config.ts`, `public/_headers`                                                                  |
| `scripts/generate-photos.ts`, `public/images/daiane-*`                                             | `<Picture>` and `src/assets/photos/*.jpg`                                                                               |
| `@font-face` rules and preload links in `root.tsx`                                                 | Fonts API in `astro.config.ts`, files in `src/assets/fonts/`                                                            |
| `workers/app.ts`, `cloudflare.config.ts` (Worker)                                                  | `cloudflare.config.ts` (assets only, no Worker code)                                                                    |
| `scripts/serve-static.ts`                                                                          | `scripts/serve-static.ts` (serves `dist/`)                                                                              |
| none                                                                                               | `scripts/measure.ts`, which produced the byte counts above                                                              |
| `app/**/*.test.ts(x)` (React Testing Library)                                                      | `src/**/*.test.ts` (Astro's Container API)                                                                              |
| `e2e/*`                                                                                            | `e2e/*`, plus `security.spec.ts`                                                                                        |
| `vite.config.ts`, `lint.config.ts`, CI, `tsconfig*`                                                | the same files, with Astro tasks and `tsconfig.astro.json` for `.astro` files                                           |

## Published preview

This copy was published as a preview at <https://daiane-fernandes-astro.daiane-fernandes.workers.dev>, built without analytics, and checked there on 2026-12-15 against the live site, `daianefernandes.ntr.br`. Lighthouse CI, `lhci autorun` with three runs per address, run twice: six runs each.

|                          | Live site (React Router) | Preview (Astro)                                                                 |
| ------------------------ | ------------------------ | ------------------------------------------------------------------------------- |
| Lighthouse, 6 runs       | 100 in all four          | 100 in all four                                                                 |
| LCP                      | 1.39 to 1.53 s           | 1.22 to 1.54 s (the slowest was the first run, 1.54 s; the rest 1.22 to 1.24 s) |
| CLS                      | 0                        | 0                                                                               |
| Total bytes (Lighthouse) | 127,358 to 127,415       | 118,712 to 120,284                                                              |

Read these with care. The live site loads the analytics beacon and the preview does not, which probably accounts for much of the 7 KB difference in bytes (I did not measure the beacon's size) and for part of the difference in LCP. The two also sit on different hosts, so the network path differs, and I did not check which commit the live site was built from. The local comparison above, where both builds are served the same way and both load the beacon, is the like-for-like one.

On the published preview, the response headers from `public/_headers` arrive on the page, on the 404 page and on a hashed asset (one-year `immutable` cache), and an unknown address answers `404` with the Portuguese page.

## What differs on purpose

- The photo and font files have hashed names under `/_astro/`, cached for a year.
- The security policy is a `<meta>` tag with hashes computed by Astro; the original sends a header made by a build script. `frame-ancestors` and the other headers come from `public/_headers`.
- Component styles are scoped with `:where(.astro-*)` classes. (An early design note expected `data-astro-cid-*` attributes; with `scopedStyleStrategy: 'where'` Astro uses classes.)
- Fallback fonts are generated by Astro instead of tuned by hand.
- The sitemap is `sitemap-index.xml`, pointing to `sitemap-0.xml`. Since the switch, `/sitemap.xml` redirects to it.
- One hidden element holds the analytics token, so the script that loads the beacon is identical in every build.

## Does it look the same?

Full-page screenshots with motion reduced, compared pixel by pixel: the page heights are identical (9,355 px at 412 wide, 6,898 px at 1280). A pixel counts as different when its colour channels together differ by more than 12 (out of 765). By that strict test 0.53% of pixels differ at 412 and 0.27% at 1280; when the threshold is 48, which ignores anti-aliasing, 0.09% and 0.004% do. The differing pixels are in the two photos, which are encoded and cropped differently, and in the text of the opening headline, where the glyph edges are drawn slightly differently.

Computed styles of every element and pseudo-element, compared at five widths (360, 412, 768, 1280 and 1440 px), four scroll positions and with motion on and off, 40 combinations in all. They match except for two things: the width of the two footer paragraphs, which differs by less than 0.1 px (and the footer grid columns that follow from it at 1280 px), and the hidden element that holds the analytics token, which exists only in this copy.

## Problems met on the way

- `vp check` formats and lints `.astro` files but does not type check them. `vp run typecheck` does, with `tsrs` and the `@astrojs/ts-content-mapper`. That mapper is at 0.2.1 and `tsrs` is a release candidate, so this part of the toolchain is the least settled.
- With Astro's default CSS target the minifier folds `animation-timeline` into the `animation` shorthand, which browsers reject. The scroll movement then disappeared and only the browser tests noticed. `vite.build.cssTarget` in `astro.config.ts` fixes it.
- Astro treats every `.ts` file in `src/pages/` as a route, so page tests live in `src/components/`.
- The Container API used by the unit tests is marked experimental.
