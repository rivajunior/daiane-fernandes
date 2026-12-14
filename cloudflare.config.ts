import { defineConfig } from 'cf/config'

// Static files only, so there is no Worker code. The name is not the live site's: deploying this
// copy never touches it.
export default defineConfig({
  worker: {
    name: 'daiane-fernandes-astro',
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
