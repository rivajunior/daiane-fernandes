import { defineConfig } from 'vite-plus'

import { lintConfig } from './lint.config.ts'

export default defineConfig({
  run: {
    // Never cached: these have to run against what is on disk now, not a replayed result.
    tasks: {
      build: { command: 'astro build', cache: false },
      'test:e2e': { command: 'playwright test', dependsOn: ['build'], cache: false },
      lhci: { command: 'lhci autorun', dependsOn: ['build'], cache: false },
      deploy: { command: 'cf deploy dist', dependsOn: ['build'], cache: false },
    },
  },
  staged: {
    '*': 'vp check --fix',
  },
  fmt: {
    ignorePatterns: ['dist', '.astro'],
    semi: false,
    singleQuote: true,
    sortImports: true,
    astro: true,
  },
  lint: lintConfig,
})
