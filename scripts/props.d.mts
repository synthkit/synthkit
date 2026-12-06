export function extract(opts?: { check?: boolean }): {
  tables: Record<string, { props: [string, string, string, string][]; shared: string[] }>
  missing: string[]
}
