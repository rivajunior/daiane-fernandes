/** Only plain, short tags get through, so a crafted link cannot put its own wording into her chat. */
function clean(value: string | null): string {
  return (value ?? '')
    .toLowerCase()
    .replaceAll(/[^a-z0-9_-]/gu, '')
    .slice(0, 24)
}

/**
 * Tells her which tagged link a visitor came through. The page is static, so it cannot know that
 * when it is built; this adds the link's `utm_source`, `utm_medium` and `utm_campaign` to the
 * reference line of every WhatsApp button, as in `(ref: header · instagram/bio)`. Nothing is stored
 * in the browser.
 */
export function tagCampaignLinks(search: string, root: ParentNode): void {
  const params = new URLSearchParams(search)
  const source = clean(params.get('utm_source'))
  if (source === '') {
    return
  }
  const tag = [source, clean(params.get('utm_medium')), clean(params.get('utm_campaign'))]
    .filter(Boolean)
    .join('/')

  for (const link of root.querySelectorAll<HTMLAnchorElement>(
    'a[data-section][href^="https://wa.me/"]',
  )) {
    const url = new URL(link.href)
    const text = (url.searchParams.get('text') ?? '').replace(/\)$/u, ` · ${tag})`)
    link.href = `https://wa.me/${url.pathname.slice(1)}?text=${encodeURIComponent(text)}`
  }
}
