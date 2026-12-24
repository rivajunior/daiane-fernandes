# Design notes

Why the site is the way it is. For commands and configuration see the [README](../README.md); for hosting see [deploy.md](deploy.md); for how it differs from the React Router version, with measurements, see [comparison.md](comparison.md).

## Intent

This is the main version of the site and the one that is live. It began as an Astro copy of the [React Router version](https://github.com/rivajunior/daiane-fernandes-react-router), with the same text, art, behavior and tests, to compare the two on size, speed, security policy and day-to-day work. It replaced that version on 2026-12-24 because it does the same job with less to maintain: no React, no Worker and no script to generate headers. The React Router version is kept as a backup.

The page is a single pt-BR landing page for Daiane Fernandes ("Nutricionista", CRN-11 20771), a nutritionist in Fortaleza, CE, who sees patients online across Brazil. It explains her work and sends people to WhatsApp to book a first consultation or ask questions. Her text decides the words and the sections. The design decides the look: logo, palette, fonts, line art, movement, speed and accessibility.

## Goals

- Single page, 100% Brazilian Portuguese (`<html lang="pt-BR">`).
- Prerendered; semantic HTML, Open Graph, JSON-LD `Nutritionist` with `areaServed: BR`, sitemap, robots, canonical.
- Lighthouse 100 in all four categories. CI enforces it on mobile with analytics off (`lighthouserc.json`; the test server removes the analytics token).
- WCAG 2.2 AA: keyboard, focus states, contrast, reduced motion, landmarks, skip link.
- A complete page without animation or JavaScript.
- Cheap to host, with good latency in Brazil.

## Non-goals and anti-goals

No blog, CMS, login, payments, multi-language, contact form, online scheduling, review collection, social feed or server code. WhatsApp is the only booking channel. No email address is shown.

The work has failed, even if it functions, when art or movement covers text or buttons or pulls attention from booking; the page gets noticeably slower to load or scroll on a phone; imagery suggests diet culture (scales, measuring tapes, before-and-after bodies, "good" and "bad" food); or her wording is changed without her knowing.

## Illustrations and movement

One plant ties the page together: drifting leaves behind every section, sprouts in "how it works", a potted plant beside the video call, two stems joining at the end.

- **Art:** SVG in `src/components/art/`, thin lines and the leaf from the logo, palette colors only, always `aria-hidden` with labels in real HTML text. No stock or AI-generated photos.
- **Less reading:** the six ways she helps and the reviews are native swipe rows (the edge with more to show fades, and where the browser draws dots and arrows they replace the scrollbar); the six questions open with `details`, each on its own. All of that text stays in the HTML.
- **Where you are:** a stem with a leaf sits under the menu link of the section being read. Footer links use the same stem. Both are scroll-driven CSS, with a transparent native underline kept so links stay recognizable.
- **Movement:** CSS scroll-driven animation only, in layers. The base styles are the finished drawing, so reduced motion and older browsers see it still. Decorated sections use `overflow: clip`; `hidden` would stop the movement.
- **Blur:** only the two photos use it. Headings, text, buttons and illustrations never blur, because blurred or faded text failed contrast wherever the page rested.
- **Leaves stay behind text and buttons.** They are faint enough that text they pass behind keeps WCAG AA contrast, and art never causes sideways scrolling. E2E tests check both.
- **Booking is always in reach:** the header button from 48rem, the menu from 74rem, and below 48rem a button fixed at the bottom.
- **One booking button at a time:** while a booking button in the page is on screen, the bottom button leaves and the header button turns into an outline, so two identical buttons never compete. The swap follows the scroll, easing over the first and last 15% of the other button's pass instead of snapping. On phones from 23rem up with motion allowed, there only ever looks to be one booking button around the hero and closing buttons, which are the floating button's size and carry its shadow. On the first scroll a stand-in that looks and leads like the hero button takes its exact place, leaves a dashed outline and drops to the bottom, turning into the floating button half-way, in one step so its wording is always readable and always matches where a tap goes. The closing button is never flown to: its place is a dashed outline until it scrolls up to the floating button, which it then replaces, so the page can end anywhere with nothing caught in flight. Once the closing button is half under the header it gives way to its outline and the floating one returns. The page's own buttons are clipped away rather than hidden, which keeps them within reach of a keyboard and a screen reader, and focusing one shows it, with the floating button stepping aside for as long as it is on screen. The bottom button is also gone before a button in the middle of the page rises from the bottom edge. The two middle buttons can be on screen together, so their fades sit on different elements (the bar and the button in it): fades on the same element would undo each other. Below 23rem the hero text wraps to two lines and the buttons would differ in height, so those screens keep the plain swap. The header button takes the strongest of four numbers, one for each in-page button, rather than four animations setting its colours: two buttons can be on screen at once and the later animation would otherwise flash the button back to filled. `e2e/booking.spec.ts` and `e2e/handoff.spec.ts` check that the buttons line up, that exactly one shows at every few pixels around the hero and closing buttons and at the end of the page on ten screen heights, and that the bottom button is never half faded beside a page button. This is scroll-driven CSS too (`src/styles/booking.css`).

## What Astro replaces

| React Router version                                                       | This one (Astro)                                                                          |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| React components and prerendering                                          | `.astro` components rendered to static HTML; no framework runtime                         |
| Routes and meta tags in `app/`, prerendered `sitemap.xml` and `robots.txt` | `src/pages/` (home, 404, `robots.txt`), `src/components/Seo.astro` and `@astrojs/sitemap` |
| Page stripped of React Router's scripts                                    | Nothing to strip: a page ships only the scripts it asks for                               |
| Photo generation script and files in `public/images/`                      | Astro's image service (sharp) from `src/assets/photos/`, AVIF, WebP and JPEG at build     |
| Fonts in `public/fonts/`                                                   | Astro's font API with local files in `src/assets/fonts/`, preloaded                       |
| Headers script writing CSP hashes into `_headers`                          | `security.csp` in `astro.config.ts`, plus a fixed `public/_headers`                       |
| A Worker for files that match nothing, adding headers to its answers       | No Worker: `_headers` covers every file, and `notFoundHandling: '404-page'` serves 404    |

Page text, the contact details, the plain CSS and the browser tests carry over almost unchanged.

## Security policy

Two parts, because a `<meta>` policy cannot carry everything:

- **`security.csp` in `astro.config.ts`.** Astro writes the policy into each page as a `<meta http-equiv="content-security-policy">` tag and adds a hash for every style and script it puts there. The directives are `default-src 'self'`, `img-src 'self' data:`, `font-src 'self'`, `connect-src`, `object-src 'none'`, `base-uri 'none'` and `form-action 'self'`, with the script and style sources set to `'self'` plus the hashes. The Cloudflare analytics script and report host are added only when a token is set, so a build without one has a tighter policy.
- **`public/_headers`** for what a meta tag cannot say: `Content-Security-Policy: frame-ancestors 'none'` (browsers ignore `frame-ancestors` in a meta tag), HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Cross-Origin-Opener-Policy`, `Referrer-Policy` and `Permissions-Policy`, for every path, and the cache lifetimes below.

`e2e/security.spec.ts` loads the built page, fails on any `securitypolicyviolation` event and checks each header. The dev server sends no policy, so check changes against a build.

Because the policy allows styles and scripts by hash, the page follows these rules:

- No `style` attributes. Position and speed come from classes.
- No executable `is:inline` scripts. Bundled `<script>` tags are hashed by Astro. The one `is:inline` tag is the JSON-LD data block, which is not executed.
- No `layout` option on images, because it writes inline styles.

## Caching

Processed files in `/_astro/` have content hashes in their names and are cached for a year, immutable. Files in `/images/` are cached for a year without `immutable`: rename them when they change. The logos and icons are cached for a day. HTML has no rule of its own, so Cloudflare's default applies.

## Technical decisions

- **Framework:** Astro 7, static output, TypeScript. The home page, 404 page, sitemap and robots are prerendered.
- **Hosting:** Cloudflare static assets. There is no adapter and no `wrangler.jsonc`: `cf deploy dist` takes the built directory, and `cloudflare.config.ts` names the worker and its settings (see [deploy.md](deploy.md)).
- **JS budget:** two small inline modules, hashed by the policy: one loads the analytics beacon after the first paint (`src/scripts/analytics.ts`), the other tags the WhatsApp buttons with the link a visitor came through (`src/scripts/campaign.ts`). The swipe rows' dots and arrows come from `src/styles/carousel.css`, which holds the dot count for each screen width. Adding or removing a card means updating those counts, and `e2e/rows.spec.ts` checks them.
- **Styles:** plain CSS with variables. Shared sheets are in `src/styles/`; each component keeps its own rules in a `<style>` block. `inlineStylesheets: 'always'` puts everything in the HTML, so the page asks for no stylesheet.
- **Scoped styles:** `scopedStyleStrategy: 'where'` keeps component scoping from adding specificity. Astro then adds `astro-*` classes to elements, not `data-astro-cid-*` attributes.
- **CSS target:** `vite.build.cssTarget` is set to Vite's "baseline widely available" browsers. Without it the minifier folds `animation-timeline` into the `animation` shorthand, which browsers reject, and the scroll-driven animation is lost. Nothing but the browser tests notices.
- **Photos:** `src/assets/photos/hero.jpg` is cropped to 4:5 and stored without metadata; a better version can replace it. The hero is served at 400, 640, 880 and 1200px wide, with a small blur placeholder that the build writes into the CSS. The About photo is a 640px copy; with the original, add wider sizes.
- **Fonts:** Fraunces and Jost, variable, Latin subsets limited to weights 400 to 500, self-hosted with `font-display: swap`, preloaded, with system fallbacks. Only open-license look-alikes are used because the brand fonts (Chan Romance, ITC Avant Garde Gothic) are commercial.
- **Palette:** `#143F31` (dark green), `#698476` (sage), `#FFF7F3` (cream), `#FFFFFF`, `#000000`. Sage fails contrast for text; use it for decoration only.
- **Browser support:** the most demanding features are CSS `color-mix()`, `aspect-ratio` and `backdrop-filter`. Scroll-driven animation (`animation-timeline`) is newer, so it sits behind `@supports` and the page is complete without it. Scroll markers and scroll buttons (Chrome and Edge 135) are not in Safari or Firefox as of late 2026, where the rows have no dots or arrows.

## Tooling

Vite+ (`vp`) for lint, format and tests; Astro for dev server and build; Playwright with axe for end-to-end and accessibility tests; Lighthouse CI in GitHub Actions (`.github/workflows/ci.yml`).

- **Type check:** `vp run typecheck` runs `astro sync`, `tsrs -b` and `tsrs -p tsconfig.astro.json --runExternalCode`. `vp check` lints and formats `.astro` files but does not type check them.
- **TypeScript config:** `tsconfig.app.json` covers `src/`; `tsconfig.node.json` covers the config files, `scripts/` and `e2e/`. Both extend `tsconfig.json`, which turns on `strict`, `noUncheckedIndexedAccess`, `noImplicitReturns`, `noUnusedLocals` and `noUnusedParameters`, `erasableSyntaxOnly` (scripts run directly under Node's type stripping) and `verbatimModuleSyntax`. `tsconfig.app.json` also turns on `exactOptionalPropertyTypes`, which Astro's own config types do not pass. `tsconfig.astro.json` adds `@astrojs/ts-content-mapper` so TypeScript can read `.astro` files; it is separate because `vp check` fails on a config that names a content mapper.
- **Tests:** unit tests sit next to the code and run in Vitest through Astro's config (`vitest.config.ts`). Page tests live in `src/components/`, because Astro treats every `.ts` file in `src/pages/` as a route. Browser tests are in `e2e/`, run against `scripts/serve-static.ts`, which serves `dist/` with its `_headers`, brotli and 404 page.
- **Deploy task:** `vp run deploy` is `cf deploy dist` after a build, defined in `vite.config.ts`.

## Professional rules

The page has to respect the Brazilian nutritionists' ethics code: [CFN 599/2018](https://cfn.org.br/wp-content/uploads/2026/04/RESOLUCAO-CFN-No-599_2018.pdf) and its replacement, [CFN 856/2026](https://ses.sp.bvs.br/wp-content/uploads/2026/04/U_RS-CFN-856_250426.pdf). Not legal advice.

- Name, profession and CRN number are shown.
- No AI-generated images of people.
- Publish a review only with the patient's written consent. Never publish one that mentions weight, exams or body changes, and never add results, before-and-after images, guarantees, promotions or discounts.

## Invariants

These are easy to break by accident; tests and CI guard most of them.

- **The WhatsApp number stays out of the page text.** It appears only inside `wa.me` links. The Instagram handle is the only "@" on the page.
- **No third-party scripts** except the Cloudflare Web Analytics beacon, only when a token is set, and never on the dev server. No cookies, reCAPTCHA or tag managers.
- **No `style` attributes** (see Security policy).
- **No animation, carousel or icon libraries.**
- **One `h1`**, with headings in order.
- **Contact details are checked.** A unit test fails on a `whatsappNumber` with spaces, `+` or letters, and on a `siteUrl` that isn't a bare `https://` address.
- **Only public values in source.** The WhatsApp number and CRN are published on the page and live in `src/content/site.ts`. The site has no secrets.

## Analytics

Cloudflare Web Analytics, chosen over Google Analytics because it stores nothing in the browser, according to Cloudflare, which removes the cookie banner. This is not legal advice on LGPD.

The beacon is requested only after the page has loaded and painted, because as a plain script tag it delayed the first paint in Lighthouse. A visitor who leaves before then is not counted. It reports visits, referrers, countries, devices and Core Web Vitals; it has no custom events and ignores query strings, so WhatsApp clicks and campaign tags are not measured. The reference line in the pre-filled WhatsApp message shows which chats started on the site, unless the visitor rewrites it.

## Accepted differences from the React Router version

- The security policy for scripts and styles is a meta tag in each page, not a header. The page itself carries the policy, and `frame-ancestors` comes from `_headers`.
- No Worker: every file gets the same headers from `_headers`, and unknown paths get the static 404 page.
- The sitemap is an index plus one file (`sitemap-index.xml`, `sitemap-0.xml`) rather than a single `sitemap.xml`, which redirects to the index.
- The analytics token is read at build time from `CF_WEB_ANALYTICS_TOKEN`, not from a Worker setting.
- The type checker reads `.astro` files through a content mapper that is configured apart from the rest.

## Known limitations

- Safari and Firefox show the swipe rows without dots or arrows ([support](https://caniuse.com/wf-scroll-markers)).
- Where the dots and arrows exist, an arrow loses keyboard focus when it reaches the end and becomes disabled, and they come before the cards in the keyboard order although they are drawn below. Both are the browser's behavior, and both are weak points against the WCAG 2.2 AA goal. They have not been tried with a screen reader.
- The menu's current-section mark needs scroll-driven animation, and assistive technology is not told about it.
- Without scroll-driven animation both booking buttons always show.
- The scroll movement has not been checked on a real iPhone.
- The security policy for scripts and styles is a meta tag, so it cannot report violations and does not cover what comes before it in the page.
