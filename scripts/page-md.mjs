/* A page as Markdown, for agents and anything else that reads text: pages/<path>.md beside each page's HTML, served at
   the page's address plus .md (vite.config.ts, routes()). It is made from the same pre-rendered HTML as the page, so
   the two can't differ: the article (or a full-width page's main) only, with the running demos left out (their code is printed beside them) and
   the site's buttons dropped. */
import TurndownService from "turndown"
import { gfm } from "@joplin/turndown-plugin-gfm"
import { parseHTML } from "linkedom"

export function pageMarkdown(html, { title, url }) {
  const { document } = parseHTML(`<!doctype html><html><body>${html}</body></html>`)
  /* the article, or on a full-width page (the Editor, Showcase) everything in <main> */
  const article = document.querySelector("article") ?? document.querySelector("main")
  if (!article) throw new Error(`page-md: ${url} has no <article> or <main>`)
  /* each demo's code, which the page shows only when its Code view is open, takes the demo's place */
  article.querySelectorAll("[data-md-code]").forEach((el) => {
    const pre = el.querySelector("pre"); pre.setAttribute("data-lang", el.getAttribute("data-md-code") || "tsx"); el.replaceWith(pre)
  })
  /* a code block's file name goes on its fence, as title="tempo.tsx" */
  article.querySelectorAll("[data-slot=code-block-title]").forEach((t) => {
    const pre = t.closest("[data-slot=code-block]")?.querySelector("pre")
    if (pre && t.textContent.trim()) pre.setAttribute("data-title", t.textContent.trim())
    t.remove()
  })
  /* keys read as code, and keys side by side (Page Up, Page Down) as alternatives */
  article.querySelectorAll("kbd").forEach((k) => {
    const c = document.createElement("code"); c.textContent = k.textContent; k.replaceWith(c)
    if (c.previousSibling?.nodeName === "CODE") c.before(document.createTextNode(" / "))
  })
  /* the props table's last column is unheaded on screen, where its place says what it is; here it needs its name */
  article.querySelectorAll("th").forEach((th) => { if (!th.textContent.trim() && th.previousElementSibling?.textContent.trim() === "Default") th.textContent = "Description" })
  /* what only works on screen: the parts themselves, buttons, icons and anything hidden */
  article.querySelectorAll(".sk, button, svg, [aria-hidden=true], [hidden], script, style").forEach((el) => el.remove())
  const td = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced", bulletListMarker: "-" })
  td.use(gfm)
  /* a list of facts (Made by, Licence) as one bold term per line */
  td.addRule("dt", { filter: "dt", replacement: (c) => `\n**${c.trim()}:** ` })
  td.addRule("dd", { filter: "dd", replacement: (c) => `${c.trim()}  \n` })
  td.addRule("dl", { filter: "dl", replacement: (c) => `\n\n${c.trim()}\n\n` })
  td.addRule("code", {
    filter: (n) => n.nodeName === "PRE",
    replacement: (_c, n) => {
      const lang = n.getAttribute("data-lang") ?? n.closest("[data-lang]")?.getAttribute("data-lang") ?? ""
      /* a highlighted block has one element per line */
      const lines = n.querySelectorAll("[data-slot=code-block-line]")
      const text = lines.length ? [...lines].map((l) => l.textContent).join("\n") : n.textContent
      const title = n.getAttribute("data-title")
      return `\n\n\`\`\`${lang}${title ? ` title="${title}"` : ""}\n${text.replace(/\n$/, "")}\n\`\`\`\n\n`
    },
  })
  /* a card (a link round a name and a line) reads as the name, linked, then its line */
  article.querySelectorAll("a").forEach((a) => {
    const parts = [...a.querySelectorAll("*")].filter((c) => !c.children.length && c.textContent.trim())
    if (parts.length < 2) return
    const rest = parts.slice(1).map((c) => c.textContent.trim()).join(" ")
    a.textContent = parts[0].textContent.trim()
    a.after(document.createTextNode(`: ${rest}`))
  })
  /* captions drawn as touching spans (a swatch's "Chalk" "Carbon") read as separate words */
  article.querySelectorAll("div > span, span > span").forEach((el) => {
    const prev = el.previousSibling
    const left = prev?.nodeType === 3 ? prev.textContent : prev?.nodeType === 1 && prev.nodeName === "SPAN" ? prev.textContent : ""
    if (/\w$/.test(left) && /^\w/.test(el.textContent)) el.before(document.createTextNode(" · "))
  })
  /* links set side by side (a list of tags) read as a list */
  article.querySelectorAll("a").forEach((a) => { if (a.nextSibling?.nodeName === "A") a.after(document.createTextNode(", ")) })
  /* links within the site, written out in full so they work outside it, and to a page's own text version */
  article.querySelectorAll("a[href^='/']").forEach((a) => {
    const to = new URL(a.getAttribute("href"), url)
    if (to.pathname !== "/" && !/\.\w+$/.test(to.pathname) && !to.pathname.startsWith("/r/")) to.pathname += ".md"
    a.setAttribute("href", to.href)
  })
  /* install commands print in the reader's package manager, pnpm until they pick one; the text version uses npm's */
  const md = td.turndown(article.innerHTML).replace(/\u200b/g, "").replaceAll("pnpm dlx shadcn@", "npx shadcn@").replace(/\n{3,}/g, "\n\n").trim()
  return `${md}\n\n---\nSource: ${url}\n`
}
