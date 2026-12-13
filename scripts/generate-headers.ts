import { readFileSync, writeFileSync } from 'node:fs'

import { buildHeadersFile } from '../app/headers.ts'
import { extractInlineScriptHashes, extractInlineStyleHashes } from '../app/inline-script-hashes.ts'

// Build Output written by `@cloudflare/vite-plugin`; `cf deploy` uploads it as is.
const workerDir = '.cloudflare/output/v1/workers/default'
const assetsDir = `${workerDir}/assets`

const html = readFileSync(`${assetsDir}/index.html`, 'utf8')
// Our own build output, so its shape is known.
// oxlint-disable-next-line typescript/no-unsafe-type-assertion
const workerConfig = JSON.parse(readFileSync(`${workerDir}/worker.config.json`, 'utf8')) as {
  env?: Record<string, { type: string; value?: string } | undefined>
}
const analyticsEnabled = Boolean(workerConfig.env?.CF_WEB_ANALYTICS_TOKEN?.value?.trim())

const scriptHashes = [...new Set(extractInlineScriptHashes(html))]
const styleHashes = [...new Set(extractInlineStyleHashes(html))]
writeFileSync(
  `${assetsDir}/_headers`,
  buildHeadersFile({ scriptHashes, styleHashes, analyticsEnabled }),
)
console.log(
  `Wrote ${assetsDir}/_headers (${scriptHashes.length} script and ${styleHashes.length} style hashes, analytics=${analyticsEnabled})`,
)
