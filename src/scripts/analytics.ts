const BEACON_SCRIPT = 'https://static.cloudflareinsights.com/beacon.min.js'

/**
 * Adds the Web Analytics beacon once the page has loaded and is on screen. The beacon comes from
 * another origin, and requesting it earlier delays the first paint. The browser reports that paint,
 * even one that happened before the observer started.
 */
export function loadBeaconAfterPaint(token: string): void {
  addEventListener(
    'load',
    () => {
      new PerformanceObserver((list, observer) => {
        if (list.getEntriesByName('first-contentful-paint').length === 0) {
          return
        }
        observer.disconnect()
        const beacon = document.createElement('script')
        beacon.type = 'module'
        beacon.src = BEACON_SCRIPT
        // The beacon reads its settings from this attribute.
        beacon.dataset.cfBeacon = JSON.stringify({ token })
        document.body.append(beacon)
      }).observe({ type: 'paint', buffered: true })
    },
    { once: true },
  )
}
