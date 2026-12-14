import { defineConfig, createServer } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import path from "node:path"
import fs from "node:fs"
import { extract, propsTables } from "./scripts/props.mjs"
import { buildLlms, ledeFor } from "./scripts/llms.mjs"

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
   Search engines and link previews read a page's <head> before any script runs, so each page is served its own copy
   of index.html, pages/<path>.html, with its title, its lede as the description, its address as the canonical
   link and og:url, and its own share picture where it has one (Page.image). A folder that opens its group's
   first page (/docs/guides) is served that page's copy, so its
   canonical link names the page. A public build also writes robots.txt and sitemap.xml; a preview build (SK_PREVIEW=1)
   writes the robots.txt that keeps crawlers out instead (preview(), above).
   Netlify reads _redirects before netlify.toml and takes the first rule that matches, so a rule that must win over
   the 200s (a move from another host) comes first. Such rules are the deploy's own: SK_FIRST_REDIRECTS, one per line. */
const FIRST = (process.env.SK_FIRST_REDIRECTS ?? "").split("\n").map((l) => l.trim()).filter(Boolean)
const SITE = "https://synthkit.dev"
type Head = { file: string; url: string; title: string; lede: string; image?: { src: string; alt: string } }
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
function routes() {
  let heads: Head[] = []
  let outDir = "dist"
  return {
    name: "routes",
    configResolved(c: { build: { outDir: string }; root: string }) { outDir = path.resolve(c.root, c.build.outDir) },
    async generateBundle(this: { emitFile(f: { type: "asset"; fileName: string; source: string }): void }) {
      const server = await createServer({ configFile: path.resolve(__dirname, "vite.config.ts"), server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error" })
      try {
        const { ROUTES, PATHS, ALL, pageAt } = (await server.ssrLoadModule("/src/docs/nav.tsx")) as { ROUTES: string[]; PATHS: Record<string, string>; ALL: { id: string; title: string; image?: { src: string; alt: string } }[]; pageAt(p: string): string | undefined }
        heads = ALL.map((p) => ({ file: `pages${PATHS[p.id]}.html`, url: SITE + PATHS[p.id], title: `${p.title} · SynthKit`, lede: ledeFor(p.id), image: p.image }))
        const fileOf = (r: string) => (r === "/" ? "/index.html" : `/pages${PATHS[pageAt(r)!]}.html`)
        this.emitFile({ type: "asset", fileName: "_redirects", source: [...FIRST, ...ROUTES.map((r) => `${r}  ${fileOf(r)}  200`)].join("\n") + "\n" })
        if (!PREVIEW) {
          this.emitFile({ type: "asset", fileName: "robots.txt", source: `User-agent: *\nAllow: /\nDisallow: /pages/\n\nSitemap: ${SITE}/sitemap.xml\n` })
          /* plus the Showcase builds we host, which live on synthkit.dev though another project serves them */
          const hosted = (JSON.parse(fs.readFileSync("src/docs/showcase.json", "utf8")).entries as { url: string }[]).map((e) => e.url).filter((u) => u.startsWith(SITE + "/"))
          const urls = [SITE + "/", ...heads.map((h) => h.url), ...hosted]
          this.emitFile({ type: "asset", fileName: "sitemap.xml", source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n` })
        }
      } finally { await server.close() }
    },
    /* the copies are made from the built index.html, so they load the same scripts and styles */
    writeBundle() {
      const home = fs.readFileSync(path.join(outDir, "index.html"), "utf8")
      const meta = (html: string, attr: string, value: string) => html.replace(new RegExp(`(<meta ${attr} content=")[^"]*(")`), `$1${esc(value)}$2`)
      for (const h of heads) {
        let html = home.replace(/<title>[^<]*<\/title>/, `<title>${esc(h.title)}</title>`).replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${h.url}$2`)
        html = meta(meta(html, 'property="og:title"', h.title), 'property="og:url"', h.url)
        if (h.lede) html = meta(meta(html, 'name="description"', h.lede), 'property="og:description"', h.lede)
        if (h.image) html = meta(meta(html, 'property="og:image"', SITE + h.image.src), 'property="og:image:alt"', h.image.alt)
        fs.mkdirSync(path.dirname(path.join(outDir, h.file)), { recursive: true })
        fs.writeFileSync(path.join(outDir, h.file), html)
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
      const server = await createServer({ configFile: path.resolve(__dirname, "vite.config.ts"), server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error" })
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
