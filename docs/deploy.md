# Deploying to Cloudflare Workers

The site is a React Router app on Cloudflare Workers with static assets. The home page, `sitemap.xml` and `robots.txt` are prerendered at build time; files are served without running the Worker, which only handles requests that match no file. Security headers come from `_headers` for files and from the Worker for everything else.

## One-time setup

1. Create a Cloudflare account and run `vp exec cf auth login` (Wrangler logins are not reused).
2. Set `siteUrl` (final `https://` address, no trailing slash) and `whatsappNumber` (digits, country code included) in `app/content/site.ts`, and optionally `CF_WEB_ANALYTICS_TOKEN` in the `env` of `cloudflare.config.ts` (see [Analytics](#analytics)). These values are baked into the prerendered HTML at build time, so redeploy after changing them.

## HTTPS

The Worker does not redirect HTTP to HTTPS. In the Cloudflare dashboard, open the domain, then SSL/TLS > Edge Certificates, and turn on **Always Use HTTPS**. Check it with `curl -I http://daianefernandes.ntr.br/`, which should answer `301` with an `https://` location.

## Deploy

```bash
vp install
vp run test
vp run deploy   # build + generate CSP/_headers + cf deploy
```

Preview URLs are off (`previewUrls` in `cloudflare.config.ts`), so an uploaded version has no public address of its own. To share a preview, turn the setting on first; that also revives earlier preview addresses and aliases.

`vp run build` writes `.cloudflare/output/v1/workers/default/assets/_headers` with a CSP that allow-lists the hashes of the inline stylesheet and of any inline script (the analytics loader, when there is a token) and, only when `CF_WEB_ANALYTICS_TOKEN` is set, the Cloudflare Web Analytics hosts.

## Analytics

1. In the Cloudflare dashboard, open Web Analytics, choose "Add a site" and enter the site's hostname (today `daianefernandes.ntr.br`).
2. Open "Manage site" and copy only the `token` value from the JS snippet. The page adds the script itself, after it has loaded and painted, so don't paste the snippet anywhere.
3. Put the value in `CF_WEB_ANALYTICS_TOKEN` in `cloudflare.config.ts` and redeploy. The token is public: it appears in the page HTML.

The hostname must match the one visitors use, so update it in the dashboard when the custom domain goes live. If the domain is proxied through Cloudflare, keep automatic setup off so the script is not added twice.

## Custom domain (.br)

Register the domain at registro.br, add it to Cloudflare, then in the dashboard open Workers & Pages > the worker > Settings > Domains & Routes and add the domain. TLS is automatic. Update `siteUrl` in `app/content/site.ts` and redeploy.

## Other hosts

The static files in `.cloudflare/output/v1/workers/default/assets` can go to another host, which then has to set the headers in its `_headers` file.
