/* The props tables in the docs are read from the parts themselves: each prop's name and type from its `XProps`
   type, its description from the comment above it, and its default from a closing "Default: …." in that comment or
   from the function's own default. One source, so a table can't drift from the code.

   node scripts/props.mjs          prints the tables as JSON
   node scripts/props.mjs --check  fails if a prop has no comment */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
/** The library and every part file, read afresh each time, so a part added or removed is picked up. */
const files = () => ["registry/synthkit/lib/synthkit.tsx", "registry/synthkit/lib/sounds.ts", ...fs.readdirSync(path.join(ROOT, "registry/synthkit/ui")).filter((f) => f.endsWith(".tsx")).sort().map((f) => `registry/synthkit/ui/${f}`)]
/** Props every element takes, which the tables leave out. */
const SKIP = new Set(["className", "style"])

/** The index of the bracket that closes the one at `open`. */
function closing(src, open) {
  const pair = { "{": "}", "[": "]", "(": ")" }
  let depth = 0
  for (let i = open; i < src.length; i++) {
    const ch = src[i]
    if (ch === '"' || ch === "'" || ch === "`") { i = src.indexOf(ch, i + 1); continue }
    if (ch === "/" && src[i + 1] === "*") { i = src.indexOf("*/", i) + 1; continue }
    if (ch in pair) depth++
    else if (ch === "}" || ch === "]" || ch === ")") { depth--; if (!depth) return i }
  }
  return -1
}

/** Every `type Name = … { members }` in a file: the text before the members (what it is built from) and the members. */
function types(src) {
  const out = {}
  for (const m of src.matchAll(/^(?:export )?type (\w+)(?:<[^=]*>)? =/gm)) {
    let i = m.index + m[0].length, angle = 0, open = -1
    for (; i < src.length; i++) {
      const ch = src[i]
      if (ch === "<") angle++
      else if (ch === ">") angle--
      else if (ch === "{" && !angle) { open = i; break }
      else if (ch === "\n" && src[i + 1] === "\n") break
    }
    /* a type built only from others (KeyProps = KeyOwn & KeyHeld & …) has no members of its own */
    if (open < 0) { out[m[1]] = { head: src.slice(m.index + m[0].length, i), members: [] }; continue }
    const end = closing(src, open)
    out[m[1]] = { head: src.slice(m.index + m[0].length, open), members: members(src.slice(open + 1, end)) }
  }
  return out
}

function members(body) {
  const out = []
  let doc = null, i = 0
  while (i < body.length) {
    while (body[i] === " " || body[i] === "\t") i++
    if (body.startsWith("/**", i)) {
      const e = body.indexOf("*/", i)
      doc = body.slice(i + 3, e).split("\n").map((l) => l.replace(/^\s*\*? ?/, "").trim()).join(" ").replace(/\s+/g, " ").trim()
      i = e + 2; continue
    }
    const m = /^[ \t]*("[^"]+"|[A-Za-z_]\w*)(\?)?:[ \t]*/.exec(body.slice(i))
    if (m) {
      let j = i + m[0].length, depth = 0
      for (; j < body.length; j++) {
        const ch = body[j]
        if (ch === '"') { j = body.indexOf('"', j + 1); continue }
        if ("{[(<".includes(ch)) depth++
        else if ("}])".includes(ch) || (ch === ">" && body[j - 1] !== "=")) depth--
        else if (ch === "\n" && depth <= 0) break
      }
      out.push({ name: m[1].replace(/"/g, ""), optional: !!m[2], type: body.slice(i + m[0].length, j).trim().replace(/\s+/g, " "), doc })
      doc = null; i = j + 1; continue
    }
    const nl = body.indexOf("\n", i)
    if (body.slice(i, nl < 0 ? body.length : nl).trim()) doc = null
    i = nl < 0 ? body.length : nl + 1
  }
  return out
}

/** The defaults a function gives its props: `function Dial({ min = 0, knob = "knurl", … })`. */
function defaults(src, name) {
  const m = new RegExp(`export function ${name}\\(\\{`).exec(src)
  if (!m) return {}
  const open = m.index + m[0].length - 1, inner = src.slice(open + 1, closing(src, open)), out = {}
  let depth = 0, start = 0
  const take = (piece) => { const eq = /^\s*(?:"[^"]+"|\w+)(?::\s*\w+)?\s*=\s*([\s\S]+)$/.exec(piece); const key = /^\s*(?:"([^"]+)"|(\w+))/.exec(piece); if (eq && key) out[key[1] ?? key[2]] = eq[1].trim() }
  for (let i = 0; i <= inner.length; i++) {
    const ch = inner[i]
    if (ch === '"') { i = inner.indexOf('"', i + 1); continue }
    if (ch && "{[(".includes(ch)) depth++
    else if (ch && "}])".includes(ch)) depth--
    else if ((ch === "," && !depth) || i === inner.length) { take(inner.slice(start, i)); start = i + 1 }
  }
  return out
}

const tidy = (t) => t.replace(/React\./g, "").replace(/\s*\|\s*undefined/g, "")

export function extract({ check = false } = {}) {
  const tables = {}, missing = []
  for (const file of files()) {
    const src = fs.readFileSync(path.join(ROOT, file), "utf8"), all = types(src)
    for (const [tname, t] of Object.entries(all)) {
      if (!/Props$/.test(tname)) continue
      const name = tname.replace(/Props$/, ""), def = defaults(src, name)
      /* a part's own props: its members, after those of any local type it is built from (KeyOwn, a fader's Base) */
      const local = Object.keys(all).filter((n) => n !== tname && !/Props$/.test(n) && new RegExp(`\\b${n}\\b`).test(t.head))
      const rows = []
      const mems = [...local.flatMap((n) => all[n].members), ...t.members]
      /* a prop with a default* twin (pressed and defaultPressed) is one you control, so it has no default of its own */
      const controlled = (n) => mems.some((o) => o.name === `default${n[0].toUpperCase()}${n.slice(1)}`)
      for (const mem of mems) {
        if (SKIP.has(mem.name)) continue
        if (!mem.doc) { missing.push(`${file}: ${tname}.${mem.name}`); continue }
        const d = /(?:^|\s)Default: (.+)\.$/.exec(mem.doc)
        const plain = (v) => (v === '""' ? "—" : /^"[^"]*"$/.test(v) ? v.slice(1, -1) : v)
        const value = d ? d[1] : mem.name in def ? plain(def[mem.name]) : mem.optional ? (mem.type === "boolean" && !controlled(mem.name) ? "false" : "—") : "required"
        const row = [mem.name, tidy(mem.type), value, (d ? mem.doc.slice(0, d.index) : mem.doc).trim()]
        const at = rows.findIndex((r) => r[0] === mem.name)
        if (at < 0) rows.push(row); else rows[at] = row
      }
      /* which of the shared props it takes */
      const part = /\bPartProps\b/.exec(t.head) || local.some((n) => /\bPartProps\b/.test(all[n].head))
      const omit = [...(/Omit<PartProps, ([^>]+)>/.exec(t.head + local.map((n) => all[n].head).join(" "))?.[1] ?? "").matchAll(/"(\w+)"/g)].map((m) => m[1])
      tables[name] = { props: rows, shared: part ? ["material", "finish", "color", "span", "at", "silent"].filter((n) => !omit.includes(n) && !rows.some((r) => r[0] === n)) : [] }
    }
  }
  if (check && missing.length) throw new Error(`Props with no comment (the docs tables are built from them):\n  ${missing.join("\n  ")}`)
  return { tables, missing }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { tables, missing } = extract()
  if (process.argv.includes("--check")) {
    if (missing.length) { console.error(`Props with no comment:\n  ${missing.join("\n  ")}`); process.exit(1) }
    console.log(`props: ${Object.keys(tables).length} parts, every prop has a comment.`)
  } else console.log(JSON.stringify(tables, null, 2))
}

/* virtual:props: every part's props table, read from its types and the comments above each prop, so the docs can't
   drift from the code. A prop with no comment fails the build. Used by the docs site and the lab. */
export function propsTables() {
  const ID = "virtual:props", RID = "\0" + ID, dir = path.join(ROOT, "registry/synthkit")
  return {
    name: "props-tables",
    resolveId: (id) => (id === ID ? RID : null),
    load(id) {
      if (id !== RID) return null
      for (const f of ["lib/synthkit.tsx", ...fs.readdirSync(path.join(dir, "ui")).map((f) => `ui/${f}`)]) this.addWatchFile(path.join(dir, f))
      return `export default ${JSON.stringify(extract({ check: true }).tables)}`
    },
    /* a part added, removed or edited: rebuild the tables */
    configureServer(server) {
      const refresh = (file) => {
        if (!file.startsWith(dir)) return
        const mod = server.moduleGraph.getModuleById(RID)
        if (mod) { server.moduleGraph.invalidateModule(mod); server.ws.send({ type: "full-reload" }) }
      }
      for (const e of ["add", "unlink", "change"]) server.watcher.on(e, refresh)
    },
  }
}
