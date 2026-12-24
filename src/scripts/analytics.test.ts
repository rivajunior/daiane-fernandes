// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vite-plus/test'

import { loadBeaconAfterPaint } from './analytics.ts'

interface Entries {
  getEntriesByName: (name: string) => unknown[]
}

const beacons = () => document.querySelectorAll<HTMLScriptElement>('script[src]')

afterEach(() => {
  vi.unstubAllGlobals()
})

test('the beacon is added only once the page has loaded and painted', () => {
  let report!: (list: Entries, observer: { disconnect: () => void }) => void
  const observed: unknown[] = []
  const disconnect = vi.fn<() => void>()
  // jsdom never paints, so the browser's report of it is stood in for.
  vi.stubGlobal(
    'PerformanceObserver',
    class {
      public constructor(callback: typeof report) {
        report = callback
      }
      public observe(options: unknown) {
        observed.push(options)
      }
    },
  )

  loadBeaconAfterPaint('abc123')
  expect(observed).toStrictEqual([])
  globalThis.dispatchEvent(new Event('load'))
  expect(observed).toStrictEqual([{ type: 'paint', buffered: true }])

  report({ getEntriesByName: () => [] }, { disconnect })
  expect(beacons()).toHaveLength(0)

  report({ getEntriesByName: () => [{}] }, { disconnect })
  expect(disconnect).toHaveBeenCalledOnce()
  expect(beacons()).toHaveLength(1)
  expect(beacons()[0]!.src).toBe('https://static.cloudflareinsights.com/beacon.min.js')
  expect(beacons()[0]!.type).toBe('module')
  expect(beacons()[0]!.dataset.cfBeacon).toBe('{"token":"abc123"}')
})
