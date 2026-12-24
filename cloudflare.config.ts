import { defineConfig } from 'cf/config'

// Static files only, so there is no Worker code. This is the live site's worker: the domain is
// attached to it in the Cloudflare dashboard, so a deploy goes live at once.
export default defineConfig({
  worker: {
    name: 'daiane-fernandes',
    compatibilityDate: '2026-10-06',
    previewUrls: false,
    observability: {
      enabled: true,
    },
    assets: {
      notFoundHandling: '404-page',
    },
  },
})
