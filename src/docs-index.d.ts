declare module "virtual:docs-index" {
  const index: Record<string, { lede: string; items: [string, string, string][] }>
  export default index
}
declare module "virtual:props" {
  /** Each part's own props as [name, type, default, description], and the shared props it takes. */
  const tables: Record<string, { props: [string, string, string, string][]; shared: string[] }>
  export default tables
}
