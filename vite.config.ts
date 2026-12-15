import { defineConfig, createServer } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import path from "node:path"
import fs from "node:fs"
import * as React from "react"
import { renderToString } from "react-dom/server"
import { extract, propsTables } from "./scripts/props.mjs"
import { buildLlms, ledeFor } from "./scripts/llms.mjs"
import { pageMarkdown } from "./scripts/page-md.mjs"
import { parseHTML } from "linkedom"

/* virtual:docs-index: the search index, extracted from the page sources at build time so the sources themselves
   don't ship. Page titles and groups come from the nav at runtime; this adds ledes, section headings, option titles
   and prop names, each with the section it lives in. */
function docsIndex() {
  const ID = "virtual:docs-index", RID = "\0" + ID
  return {
    name: "docs-index",
    resolveId: (id: string) => (id === ID ? RID : null),
    load(id: string) {
      if (id !== RID) return null
      const { tables } = extract()
      const dir = path.resolve(__dirname, "src/docs/pages"), out: Record<string, { lede: string; items: [string, string, string][] }> = {}
      for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".tsx"))) {
        const src = fs.readFileSync(path.join(dir, f), "utf8"), items: [string, string, string][] = []
        for (const m of src.matchAll(/<H2 id="([^"]+)"(?: step=\{\d+\})?>([^<]+)<\/H2>/g)) items.push(["section", m[2], m[1]])
        /* an Audio page's tools (src/docs/audio/tool.tsx), each under its own H3 */
        for (const m of src.matchAll(/<Tool id="([^"]+)" name="([^"]+)"/g)) items.push(["section", m[2], m[1]])
        for (const t of new Set([...src.matchAll(/\{ title: "([^"]+)", (?:text|node)/g)].map((m) => m[1]))) items.push(["option", t, t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")])
        for (const m of src.matchAll(/\bpart: "(\w+)"/g)) for (const [name] of tables[m[1]]?.props ?? []) items.push(["prop", name, "props"])
        if (f === "glossary.tsx") for (const m of src.matchAll(/^  \["([^"]+)", "/gm)) items.push(["term", m[1], "terms"])
        out[f.replace(/\.tsx$/, "")] = { lede: /lede[:=] ?"([^"]*)"/.exec(src)?.[1] ?? "", items }
      }
      return `export default ${JSON.stringify(out)}`
    },
    /* in the dev server, a change to a page rebuilds the index, so the overview's lines and search keep up */
    handleHotUpdate({ file, server }: { file: string; server: import("vite").ViteDevServer }) {
      if (!file.startsWith(path.resolve(__dirname, "src/docs/pages"))) return
      const mod = server.moduleGraph.getModuleById(RID)
      if (mod) server.moduleGraph.invalidateModule(mod)
    },
  }
}
/* Printed code puts one prop per line once a tag has more than three, so no line runs off the side of the page.
   Only the layout of the opening tags changes: the props and their order are the source's. */
export function propPerLine(jsx: string) {
  let out = "", i = 0
  while (i < jsx.length) {
    const open = /^<([A-Za-z][\w.]*)/.exec(jsx.slice(i, i + 64))
    if (!open) { out += jsx[i++]; continue }
    /* read the tag's props up to its closing > at depth 0, minding quotes and braces */
    let j = i + open[0].length, depth = 0, quote = "", cur = ""
    const props: string[] = []
    for (; j < jsx.length; j++) {
      const ch = jsx[j]
      if (quote) { cur += ch; if (ch === quote && jsx[j - 1] !== "\\") quote = ""; continue }
      if (ch === '"' || ch === "'" || ch === "`") { quote = ch; cur += ch; continue }
      if (ch === "{") depth++
      if (ch === "}") depth--
      if (depth === 0 && (ch === ">" || (ch === "/" && jsx[j + 1] === ">"))) break
      if (depth === 0 && /\s/.test(ch)) { if (cur) props.push(cur), (cur = ""); continue }
      cur += ch
    }
    if (cur) props.push(cur)
    const self = jsx[j] === "/", end = j + (self ? 2 : 1)
    if (props.length <= 3) { out += jsx.slice(i, end); i = end; continue }
    const indent = /[^\n]*$/.exec(out)![0].match(/^ */)![0]
    out += `<${open[1]}\n${props.map((p) => `${indent}  ${p}`).join("\n")}\n${indent}${self ? "/>" : ">"}`
    i = end
  }
  return out
}
/* An example on a part page is written once, as JSX in `node: <>…</>`, and a demo on any other page as the children
   of a `<Demo>`. This prints that same source as its `code`, so the demo and the code beside it can't differ. An
   example that gives its own `code` keeps it. */
function exampleCode() {
  return {
    name: "example-code",
    enforce: "pre" as const,
    transform(src: string, id: string) {
      if (!/src\/docs\/pages\/[^/]+\.tsx$/.test(id.split("?")[0])) return null
      return src
        .replace(/node: <>\n?([\s\S]*?)<\/>(?!,\s*code:)/g, (m, jsx: string) => `${m}, code: ${JSON.stringify(propPerLine(jsx.replace(/\s+$/, "")))}`)
        /* a <Demo> on any page prints its own children, with their indent taken off */
        .replace(/<Demo((?: [^>]*)?)>\n([\s\S]*?)\n\s*<\/Demo>/g, (_m, attrs: string, jsx: string) => {
          const lines = jsx.split("\n"), cut = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)![0].length))
          return `<Demo${attrs} code={${JSON.stringify(propPerLine(lines.map((l) => l.slice(cut)).join("\n")))}}>\n${jsx}\n</Demo>`
        })
    },
  }
}
/* A preview build (SK_PREVIEW=1, for a deploy meant only for sharing) is not for search: it asks every crawler to
   stay out three ways, a robots.txt, a robots meta tag and an X-Robots-Tag header (Netlify's _headers file).
   Feedback pins (src/docs/feedback.tsx) are their own switch, SK_FEEDBACK=1, off on synthkit.dev for now. Their notes
   go to Netlify Forms: Netlify finds the form by reading the hidden copy below in the built HTML. A plain build has
   none of this, so the public site can't ship hidden or with pins by mistake. */
const PREVIEW = process.env.SK_PREVIEW === "1"
const FEEDBACK = process.env.SK_FEEDBACK === "1"
const FEEDBACK_FIELDS = ["name", "kind", "note", "page", "where", "link", "screen", "theme", "sun"]
function preview() {
  const on = PREVIEW
  return {
    name: "preview",
    transformIndexHtml: () => [
      ...(on ? [{ tag: "meta", attrs: { name: "robots", content: "noindex, nofollow" }, injectTo: "head" as const }] : []),
      ...(FEEDBACK ? [{ tag: "form", attrs: { name: "feedback", "data-netlify": "true", "netlify-honeypot": "bot-field", hidden: true },
        children: ["bot-field", ...FEEDBACK_FIELDS].map((n) => ({ tag: n === "note" ? "textarea" : "input", attrs: { name: n } })), injectTo: "body" as const }] : []),
    ],
    generateBundle(this: { emitFile(f: { type: "asset"; fileName: string; source: string }): void }) {
      if (!on) return
      this.emitFile({ type: "asset", fileName: "robots.txt", source: "User-agent: *\nDisallow: /\n" })
      this.emitFile({ type: "asset", fileName: "_headers", source: "/*\n  X-Robots-Tag: noindex, nofollow\n" })
    },
  }
}
/* Real 404s on Netlify, and a <head> of its own for each page. The site is one page, so Netlify can't tell a page's
   path from a made-up one. This writes a _redirects file that serves each path the router knows (ROUTES in
   src/docs/nav.tsx, read by loading that module) with 200, and netlify.toml serves anything else with 404.
   Search engines, link previews and agents read a page before any script runs, so each page is served its own copy
   of index.html, pages/<path>.html, with the page itself already drawn in it (pageHtml, above), a link to its text
   version (pages/<path>.md, served at the page's address plus .md, scripts/page-md.mjs), its title, its lede as the description, its address as the canonical
   link and og:url, and its own share picture where it has one (Page.image). A folder that opens its group's
   first page (/docs/guides) is served that page's copy, so its
   canonical link names the page. A public build also writes robots.txt and sitemap.xml; a preview build (SK_PREVIEW=1)
   writes the robots.txt that keeps crawlers out instead (preview(), above).
   Netlify reads _redirects before netlify.toml and takes the first rule that matches, so a rule that must win over
   the 200s (a move from another host) comes first. Such rules are the deploy's own: SK_FIRST_REDIRECTS, one per line. */
/* The build starts a server of its own to read the site's modules (the routes, the home page, the llms files). It runs
   as a production build, so it keeps its prepared dependencies apart from the dev server's: sharing them leaves the
   dev server with production React, and nothing draws. */
const BUILD_CACHE = path.resolve(__dirname, "node_modules/.vite-build")
const FIRST = (process.env.SK_FIRST_REDIRECTS ?? "").split("\n").map((l) => l.trim()).filter(Boolean)
/* Pages that had an address of their own and were merged into another: each old address, and its .md, moves for good
   to where its content went (decision 233). */
const GONE: [string, string][] = [["/docs/quick-start", "/docs/guides/wiring"], ["/docs/guides/sun", "/docs/guides/materials"]]
const GONE_RULES = GONE.flatMap(([from, to]) => [`${from}  ${to}  301`, `${from}.md  ${to}.md  301`])
const SITE = "https://synthkit.dev"
type Chunk = { type: string; fileName: string; isEntry?: boolean; facadeModuleId?: string | null; imports?: string[]; viteMetadata?: { importedCss: Set<string> } }
type Head = { file: string; url: string; title: string; lede: string; image?: { src: string; alt: string }; body: string; links: string; md: string }
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
/* A page as HTML, for its file: what the page draws with nothing loaded, so a reader on a slow line sees it as soon as
   the stylesheet is in, and a crawler or an agent that runs no scripts reads the whole page. The app is rendered here
   as it would be at the page's address, with stand-ins for the few things of the browser's it reads while rendering
   (the address, the saved theme). The page's own code then draws over it (src/main.tsx). */
async function pageHtml(server: { ssrLoadModule(id: string): Promise<Record<string, unknown>> }, id: string, pathname: string) {
  const g = globalThis as Record<string, unknown>
  const stand = { location: { pathname, hash: "", search: "", href: SITE + pathname, origin: SITE }, history: { replaceState() {} }, localStorage: { getItem: () => null, setItem() {} }, document: { title: "", documentElement: { dataset: {} } } }
  const was = Object.fromEntries(Object.keys(stand).map((k) => [k, Object.getOwnPropertyDescriptor(g, k)]))
  for (const [k, value] of Object.entries(stand)) Object.defineProperty(g, k, { value, configurable: true, writable: true })
  try {
    const { App, ensure } = (await server.ssrLoadModule("/src/App.tsx")) as { App: React.ComponentType; ensure(id: string): Promise<void> }
    await ensure(id)
    /* twice: the page's contents list is read from its headings once it has drawn (Toc, src/App.tsx), so the first
       render finds them, the same way, and the second draws the list */
    const { document } = parseHTML(`<!doctype html><html><body>${renderToString(React.createElement(App))}</body></html>`)
    g.__skToc = [...document.querySelectorAll("main [data-toc]")].map((h: HTMLElement) => {
      const t = (h.querySelector("[data-title]") ?? h).cloneNode(true) as HTMLElement
      t.querySelector(".sr-only")?.remove()
      return { id: h.id, text: t.textContent || "", step: h.dataset.step }
    })
    return renderToString(React.createElement(App))
  } finally {
    delete g.__skToc
    for (const k of Object.keys(stand)) { if (was[k]) Object.defineProperty(g, k, was[k]!); else delete g[k] }
  }
}
function routes() {
  let home = "", homeLinks = ""
  let heads: Head[] = []
  let outDir = "dist"
  return {
    name: "routes",
    configResolved(c: { build: { outDir: string }; root: string }) { outDir = path.resolve(c.root, c.build.outDir) },
    async generateBundle(this: { emitFile(f: { type: "asset"; fileName: string; source: string }): void }, _: unknown, bundle: Record<string, Chunk>) {
      /* A page's code is a file of its own, fetched by the app once it runs, and its styles come with it. Its HTML is
         in its file from the start, so the file asks for those styles itself, and for the code early. */
      const entry = Object.values(bundle).find((c) => c.type === "chunk" && c.isEntry)
      const have = new Set<string>(); const seen = (c: Chunk) => { if (have.has(c.fileName)) return; have.add(c.fileName); c.viteMetadata?.importedCss.forEach((f) => have.add(f)); c.imports?.forEach((f) => bundle[f] && seen(bundle[f])) }
      if (entry) seen(entry)
      const linksOf = (file: string) => {
        const first = Object.values(bundle).find((c) => c.type === "chunk" && c.facadeModuleId?.endsWith(`/src/docs/pages/${file}.tsx`))
        if (!first) throw new Error(`routes: the code of src/docs/pages/${file}.tsx was not found in the build`)
        const css = new Set<string>(), js = new Set<string>()
        const walk = (c: Chunk) => { if (js.has(c.fileName)) return; js.add(c.fileName); c.viteMetadata?.importedCss.forEach((f) => css.add(f)); c.imports?.forEach((f) => bundle[f] && walk(bundle[f])) }
        walk(first)
        return [...[...css].filter((f) => !have.has(f)).map((f) => `<link rel="stylesheet" crossorigin href="/${f}">`), ...[...js].filter((f) => !have.has(f)).map((f) => `<link rel="modulepreload" crossorigin href="/${f}">`)].join("\n")
      }
      homeLinks = linksOf("home")
      /* each page's module, as src/docs/nav.tsx names it: const X = () => import("@docs/pages/<file>") … { id, load: X } */
      const nav = fs.readFileSync(path.resolve(__dirname, "src/docs/nav.tsx"), "utf8")
      const fileOfLoader = Object.fromEntries([...nav.matchAll(/const (\w+) = \(\) => import\("@docs\/pages\/([\w-]+)"\)/g)].map((m) => [m[1], m[2]]))
      const moduleOf = Object.fromEntries([...nav.matchAll(/\{ id: "([\w-]+)"[^}]*?load: (\w+)/g)].map((m) => [m[1], fileOfLoader[m[2]]]))
      const server = await createServer({ configFile: path.resolve(__dirname, "vite.config.ts"), cacheDir: BUILD_CACHE, server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error" })
      try {
        const { ROUTES, PATHS, ALL, pageAt } = (await server.ssrLoadModule("/src/docs/nav.tsx")) as { ROUTES: string[]; PATHS: Record<string, string>; ALL: { id: string; title: string; image?: { src: string; alt: string } }[]; pageAt(p: string): string | undefined }
        heads = []
        for (const p of ALL) {
          if (!moduleOf[p.id]) throw new Error(`routes: no page module found for "${p.id}" in src/docs/nav.tsx`)
          const body = await pageHtml(server, p.id, PATHS[p.id])
          heads.push({ file: `pages${PATHS[p.id]}.html`, url: SITE + PATHS[p.id], title: `${p.title} · SynthKit`, lede: ledeFor(p.id), image: p.image, body, links: linksOf(moduleOf[p.id]), md: pageMarkdown(body, { url: SITE + PATHS[p.id] }) })
        }
        home = await pageHtml(server, "home", "/")
        const fileOf = (r: string) => (r === "/" ? "/index.html" : `/pages${PATHS[pageAt(r)!]}.html`)
        /* each page's text version at its address plus .md (scripts/page-md.mjs) */
        const mdRoutes = ALL.map((p) => `${PATHS[p.id]}.md  /pages${PATHS[p.id]}.md  200`)
        this.emitFile({ type: "asset", fileName: "_redirects", source: [...FIRST, ...GONE_RULES, ...ROUTES.map((r) => `${r}  ${fileOf(r)}  200`), ...mdRoutes].join("\n") + "\n" })
        if (!PREVIEW) {
          this.emitFile({ type: "asset", fileName: "robots.txt", source: `User-agent: *\nAllow: /\nDisallow: /pages/\n\nSitemap: ${SITE}/sitemap.xml\n` })
          /* plus the Showcase builds we host, which live on synthkit.dev though another project serves them */
          const hosted = (JSON.parse(fs.readFileSync("src/docs/showcase.json", "utf8")).entries as { url: string }[]).map((e) => e.url).filter((u) => u.startsWith(SITE + "/"))
          const urls = [SITE + "/", ...heads.map((h) => h.url), ...hosted]
          this.emitFile({ type: "asset", fileName: "sitemap.xml", source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n` })
        }
      } finally { await server.close() }
    },
    /* the copies are made from the built index.html, so they load the same scripts and styles. They, and the empty
       page a made-up path is served (pages/_shell.html, netlify.toml), are made before the home page's content goes
       into index.html, so only "/" carries it. */
    writeBundle() {
      const index = path.join(outDir, "index.html"), shell = fs.readFileSync(index, "utf8")
      if (!shell.includes('<div id="root"></div>')) throw new Error("routes: index.html has no empty #root to fill")
      fs.mkdirSync(path.join(outDir, "pages"), { recursive: true })
      fs.writeFileSync(path.join(outDir, "pages/_shell.html"), shell)
      fs.writeFileSync(index, shell.replace("</head>", () => `${homeLinks}\n</head>`).replace('<div id="root"></div>', () => `<div id="root">${home}</div>`))
      const meta = (html: string, attr: string, value: string) => html.replace(new RegExp(`(<meta ${attr} content=")[^"]*(")`), `$1${esc(value)}$2`)
      for (const h of heads) {
        let html = shell.replace(/<title>[^<]*<\/title>/, `<title>${esc(h.title)}</title>`).replace("</head>", () => `${h.links}\n</head>`).replace('<div id="root"></div>', () => `<div id="root">${h.body}</div>`).replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${h.url}$2`)
        html = meta(meta(html, 'property="og:title"', h.title), 'property="og:url"', h.url)
        if (h.lede) html = meta(meta(html, 'name="description"', h.lede), 'property="og:description"', h.lede)
        if (h.image) html = meta(meta(html, 'property="og:image"', SITE + h.image.src), 'property="og:image:alt"', h.image.alt)
        fs.mkdirSync(path.dirname(path.join(outDir, h.file)), { recursive: true })
        fs.writeFileSync(path.join(outDir, h.file), html.replace("</head>", () => `<link rel="alternate" type="text/markdown" href="${h.url}.md">\n</head>`))
        fs.writeFileSync(path.join(outDir, h.file.replace(/\.html$/, ".md")), h.md)
      }
    },
  }
}
/* /llms.txt and /llms-full.txt: SynthKit for AI tools, built from the sidebar, the ledes, the prop comments and
   registry.json (scripts/llms.mjs). Written by the build, and served by the dev server at the same paths. */
function llms() {
  const load = async (server: { ssrLoadModule(id: string): Promise<Record<string, unknown>> }) => {
    const { NAV, PATHS } = (await server.ssrLoadModule("/src/docs/nav.tsx")) as { NAV: Parameters<typeof buildLlms>[0]["nav"]; PATHS: Record<string, string> }
    return buildLlms({ nav: NAV, paths: PATHS })
  }
  const FILES = { "/llms.txt": "index", "/llms-full.txt": "full" } as const
  return {
    name: "llms",
    configureServer(server: { ssrLoadModule(id: string): Promise<Record<string, unknown>>; middlewares: { use(fn: (req: { url?: string }, res: { setHeader(k: string, v: string): void; end(s: string): void }, next: () => void) => void): void } }) {
      server.middlewares.use(async (req, res, next) => {
        const which = FILES[(req.url ?? "").split("?")[0] as keyof typeof FILES]
        if (!which) return next()
        res.setHeader("Content-Type", "text/plain; charset=utf-8")
        res.end((await load(server))[which])
      })
    },
    async generateBundle(this: { emitFile(f: { type: "asset"; fileName: string; source: string }): void }) {
      const server = await createServer({ configFile: path.resolve(__dirname, "vite.config.ts"), cacheDir: BUILD_CACHE, server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error" })
      try {
        const out = await load(server)
        this.emitFile({ type: "asset", fileName: "llms.txt", source: out.index })
        this.emitFile({ type: "asset", fileName: "llms-full.txt", source: out.full })
      } finally { await server.close() }
    },
  }
}
/* Page views, by Umami (cloud.umami.is): cookieless, so no consent banner. On only when SK_UMAMI_ID (the website's id
   in Umami) is set, which it is on synthkit.dev's Netlify project, and never in a preview build. data-domains keeps
   it to synthkit.dev, so a local build or a deploy preview with the id counts nothing. Clicks worth knowing carry a
   data-umami-event attribute (the GitHub button, a Showcase entry's links). */
const UMAMI = PREVIEW ? "" : (process.env.SK_UMAMI_ID ?? "")
function umami() {
  return {
    name: "umami",
    transformIndexHtml: () => UMAMI ? [{ tag: "script", attrs: { defer: true, src: "https://cloud.umami.is/script.js", "data-website-id": UMAMI, "data-domains": "synthkit.dev" }, injectTo: "head" as const }] : [],
  }
}
export default defineConfig({
  base: "/",
  define: { __SK_FEEDBACK__: JSON.stringify(FEEDBACK) },
  plugins: [exampleCode(), react(), tailwindcss(), docsIndex(), propsTables(), preview(), umami(), routes(), llms()],
  resolve: { alias: [
    { find: /^@\/lib\/(.*)$/, replacement: path.resolve(__dirname, "registry/synthkit/lib/$1") },
    /* kits and blocks install to components/synthkit/kits/ and /blocks/, beside the parts */
    { find: /^@\/components\/synthkit\/(kits|blocks)\/(.*)$/, replacement: path.resolve(__dirname, "registry/synthkit/$1/$2") },
    { find: /^@\/components\/synthkit\/(.*)$/, replacement: path.resolve(__dirname, "registry/synthkit/ui/$1") },
    { find: /^@docs\/(.*)$/, replacement: path.resolve(__dirname, "src/docs/$1") },
    /* the docs site's own shadcn components (components.json): code-block and what it needs */
    { find: /^@site\/(.*)$/, replacement: path.resolve(__dirname, "src/$1") },
  ] },
  build: { outDir: "dist", assetsDir: "assets" },
  /* On the site /api/stars is an edge function (netlify/edge-functions/stars.ts). Here it goes straight to GitHub,
     which answers with the same field. */
  server: { proxy: { "/api/stars": { target: "https://api.github.com", changeOrigin: true, rewrite: () => "/repos/synthkit/synthkit" } } },
})
