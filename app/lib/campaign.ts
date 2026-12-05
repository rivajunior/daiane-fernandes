/**
 * The inline script that tells her which tagged link a visitor came through. The page is static, so
 * it cannot know that when it is built; this adds the link's `utm_source`, `utm_medium` and
 * `utm_campaign` to the reference line of every WhatsApp button, as in `(ref: header · instagram/bio)`.
 * Nothing is stored in the browser.
 *
 * Only plain, short tags get through, so a crafted link cannot put its own wording into her chat.
 */
export function buildCampaignTagger(): string {
  return `(()=>{const params=new URLSearchParams(location.search);const clean=(value)=>(value||'').toLowerCase().replace(/[^a-z0-9_-]/g,'').slice(0,24);const source=clean(params.get('utm_source'));if(!source)return;const tag=[source,clean(params.get('utm_medium')),clean(params.get('utm_campaign'))].filter(Boolean).join('/');for(const link of document.querySelectorAll('a[data-section][href^="https://wa.me/"]')){const url=new URL(link.href);const text=(url.searchParams.get('text')||'').replace(/\\)$/,' · '+tag+')');link.href='https://wa.me/'+url.pathname.slice(1)+'?text='+encodeURIComponent(text)}})()`
}
