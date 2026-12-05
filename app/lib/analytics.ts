const BEACON_SCRIPT = 'https://static.cloudflareinsights.com/beacon.min.js'

/**
 * The inline script that adds the Web Analytics beacon once the page has loaded and is on screen.
 * The beacon comes from another origin, and requesting it earlier delays the first paint. The
 * browser reports that paint, even one that happened before the observer started.
 */
export function buildBeaconLoader(token: string): string {
  // The beacon reads its settings from this attribute.
  const settings = JSON.stringify(JSON.stringify({ token })).replaceAll('<', '\\u003c')
  return `addEventListener('load',()=>new PerformanceObserver((list,observer)=>{if(!list.getEntriesByName('first-contentful-paint').length)return;observer.disconnect();const beacon=document.createElement('script');beacon.type='module';beacon.src='${BEACON_SCRIPT}';beacon.dataset.cfBeacon=${settings};document.body.append(beacon)}).observe({type:'paint',buffered:true}))`
}
