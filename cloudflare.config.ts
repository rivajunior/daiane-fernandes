import { bindings, defineConfig } from 'cf/config'

/**
 * Secret-like files were detected but not read or migrated: .dev.vars. Only `secrets.required` entries are migrated.
 * @see https://developers.cloudflare.com/workers/configuration/secrets/
 */

export default defineConfig({
  worker: {
    name: 'daiane-fernandes',
    compatibilityDate: '2026-10-06',
    entrypoint: './workers/app.ts',
    previewUrls: false,
    observability: {
      enabled: true,
    },
    env: {
      CF_WEB_ANALYTICS_TOKEN: bindings.text('59c1e70811094b1daab6017f7405e346'),
    },
  },
})
