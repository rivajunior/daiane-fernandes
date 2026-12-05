/** Where the pre-filled message goes, and what it says before the reference line. */
export interface WhatsappTarget {
  number: string
  message: string
}

/** The message ends with a line saying which button it came from, so she can tell her leads apart. */
export function buildWhatsappUrl(number: string, message: string, section?: string): string {
  const text = section === undefined ? message : `${message}\n\n(ref: ${section})`
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`
}
