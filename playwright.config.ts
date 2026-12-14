import process from 'node:process'

import { defineConfig, devices } from '@playwright/test'

const isCI = Boolean(process.env.CI)

export default defineConfig({
  testDir: 'e2e',
  outputDir: 'node_modules/.cache/playwright/results',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4173' },
  projects: [{ name: 'chromium', use: { ...devices['Pixel 7'] } }],
  webServer: {
    command: 'node scripts/serve-static.ts',
    env: { PORT: '4173', KEEP_ANALYTICS: '1' },
    url: 'http://localhost:4173',
    // A server already on the port may be serving an older build.
    reuseExistingServer: false,
  },
})
