export function buildLlms(site: {
  nav: { group: string; pages: { id: string; title: string; label?: string }[]; first?: { id: string; title: string } }[]
  paths: Record<string, string>
}): { index: string; full: string }
