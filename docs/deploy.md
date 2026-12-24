# Deploying to Cloudflare

**This repository deploys the live site,** <https://daianefernandes.ntr.br/>. The domain is attached to the `daiane-fernandes` worker in the Cloudflare dashboard, not in the configuration here, and a deploy leaves it alone. The [React Router version](https://github.com/rivajunior/daiane-fernandes-react-router), the backup, uses another worker name so that deploying it cannot replace this one.

The page is static files. `astro build` writes them to `dist/`, and `cf deploy dist` uploads that directory as a Cloudflare Worker with static assets. There is no adapter, no Worker code and no `wrangler.jsonc`.

## How the configuration works

`cloudflare.config.ts` is the whole deployment definition:

- `worker.name` is `daiane-fernandes`, the live site's worker.
- `worker.assets.notFoundHandling` is `'404-page'`, so an unknown path answers `404` with `404.html` from the build.
- `worker.previewUrls` is `false`, so an uploaded version has no public address of its own. Turn it on only to share a preview; that also revives earlier preview addresses and aliases.
- `worker.observability` is enabled.
- `worker.compatibilityDate` is pinned.

The `deploy` task in `vite.config.ts` runs `cf deploy dist` after the build and is never cached.

## Dry run

A dry run builds the output and runs the checks without uploading anything:

```bash
vp install
vp run build
vp exec cf deploy dist --dry-run
```

It reads the files in `dist/` and writes a build output under `.cloudflare/`, which Git ignores.

## Deploy

Deploying needs a Cloudflare login (`vp exec cf auth login`). It goes live at once:

```bash
vp install
vp run test
vp run deploy   # build + cf deploy dist
```

Then check that <https://daianefernandes.ntr.br/> answers with the headers below and that an unknown address answers 404.

## Roll back

Earlier versions stay on the worker. List them and send all traffic to the one you want:

```bash
vp exec cf workers deployments list --worker daiane-fernandes
vp exec cf workers deployments create --worker daiane-fernandes --strategy percentage \
  --versions '[{"version_id":"<id>","percentage":100}]'
```

The last React Router version, live until 2026-12-24, is `182ce0a8-e566-4790-94ad-6373ed34d6cc`. It sends no security headers, because of a mistake in how it was deployed that its repository has since fixed.

## Analytics

The page loads Cloudflare Web Analytics only when it is built with a token. `astro.config.ts` reads it from the `CF_WEB_ANALYTICS_TOKEN` environment variable at build time and has a default; the page does not read it at run time, so rebuild after changing it. The token is public: it appears in the page HTML.

- To build with another token: `CF_WEB_ANALYTICS_TOKEN=<token> vp run build`. Set it in the shell, not in a `.env` file: Astro treats an empty `.env` value as unset, and the security policy would then disagree with the page.
- To build without analytics: set the variable to an empty string. The beacon loader and the analytics entries in the security policy are left out.
- The dev server never loads analytics, and the test server removes the token from the HTML it serves unless `KEEP_ANALYTICS` is set.

In the Cloudflare dashboard, Web Analytics needs a site entry whose hostname matches the one visitors use. Today that is `daianefernandes.ntr.br`. If the domain is proxied through Cloudflare, keep automatic setup off so the script is not added twice.

## Headers and caching

`public/_headers` is copied into `dist/` and applies to every file, the 404 page included:

- `X-Robots-Tag: noindex` on `workers.dev` addresses only, so that copy of the site stays out of search results. A custom domain does not get it.
- Security headers on every path (`frame-ancestors 'none'` as a header, HSTS, `nosniff`, `X-Frame-Options`, `Cross-Origin-Opener-Policy`, `Referrer-Policy`, `Permissions-Policy`). The rest of the Content Security Policy is a meta tag in each page; see [design.md](design.md#security-policy).
- `/_astro/*` (hashed scripts, images and fonts): one year, `immutable`.
- `/images/*`: one year. Rename a file when it changes.
- The logos, favicon and Apple touch icon: one day.

`public/_redirects` sends `/sitemap.xml`, the address the React Router version used, to `/sitemap-index.xml`.

Cloudflare does not redirect HTTP to HTTPS by itself. The domain has **Always Use HTTPS** turned on, under SSL/TLS > Edge Certificates.

## Checking a build locally

`vp run preview` builds and serves `dist/` on `http://localhost:4173` with the same `_headers`, brotli and 404 page, which is also what the browser tests and Lighthouse CI use. It approximates Cloudflare's edge; it is not a substitute for a deploy.

## Other hosts

The contents of `dist/` can go to any static host. That host then has to set the headers in `_headers` itself.
