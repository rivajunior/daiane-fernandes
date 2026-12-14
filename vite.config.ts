import { cloudflare } from '@cloudflare/vite-plugin'
import { reactRouter } from '@react-router/dev/vite'
import { defineConfig, lazyPlugins } from 'vite-plus'

import { lintConfig } from './lint.config.ts'

export default defineConfig({
  run: {
    // Never cached: these have to run against what is on disk now, not a replayed result.
    tasks: {
      build: { command: 'react-router build && node scripts/generate-headers.ts', cache: false },
      'test:e2e': { command: 'playwright test', dependsOn: ['build'], cache: false },
      lhci: { command: 'lhci autorun', dependsOn: ['build'], cache: false },
      deploy: { command: 'cf deploy', dependsOn: ['build'], cache: false },
    },
  },
  staged: {
    '*': 'vp check --fix',
  },
  fmt: {
    ignorePatterns: ['build'],
    semi: false,
    singleQuote: true,
    sortImports: true,
  },
  lint: lintConfig,
  // The Cloudflare and React Router plugins are for dev/build only; they break the test runner.
  plugins: lazyPlugins(() =>
    process.env.VITEST === undefined ? [cloudflare(), reactRouter()] : [],
  ),
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: 'node',
    include: ['app/**/*.test.{ts,tsx}'],
    setupFiles: ['./app/vitest.setup.ts'],
    isolate: false,
  },
})
