export function buildLlms(site: {
  nav: { group: string; pages: { id: string; title: string; label?: string }[]; first?: { id: string; title: string } }[]
  paths: Record<string, string>
}): { index: string; full: string }
/** A page's lede by its id, or "" for a page with none. */
export function ledeFor(id: string): string
