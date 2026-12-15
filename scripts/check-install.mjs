#!/usr/bin/env node
/* The install, as a new user meets it: fresh Vite and Next apps, shadcn set up, the @synthkit registry added, then one
   shadcn command for parts and a kit. It checks that the command wrote every stylesheet import once, base before parts,
   that a second run adds no line, and that both apps type-check and build with a part on the page.
   By default the registry is this repo's own (registry.json, built and served on a local port), so it tests what is
   about to deploy; --live tests https://synthkit.dev instead. @synthkit/styles always comes from npm, so run
   npm run check:styles first. Slow (a few minutes) and needs the network: run it before a release, not on every change.
   Run: npm run check:install [-- --live] [-- --keep] */
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { execSync, spawn } from "node:child_process"

const ROOT = path.resolve(import.meta.dirname, "..")
const LIVE = process.argv.includes("--live")
const KEEP = process.argv.includes("--keep")
const PARTS = ["dial", "key", "encoder", "display"]
const KIT = "in-5"
const work = fs.mkdtempSync(path.join(os.tmpdir(), "sk-install-"))
const problems = []
const run = (cmd, cwd = work) => execSync(cmd, { cwd, stdio: "pipe", encoding: "utf8", env: { ...process.env, CI: "1" } })
const step = (msg) => console.log(`· ${msg}`)

/* the registry: this repo's, served from dist/r by a server in its own process (the commands below block this one,
   so a server here could never answer them), or the live one */
let server, registryUrl = "https://synthkit.dev/r/{name}.json"
if (!LIVE) {
  step("building the registry")
  run("npx shadcn build -o dist/r", ROOT)
  const port = 5390 + Math.floor(Math.random() * 100)
  server = spawn(process.execPath, ["-e", `
    const fs = require("fs"), path = require("path")
    require("http").createServer((req, res) => {
      const f = path.join(${JSON.stringify(path.join(ROOT, "dist/r"))}, path.basename(new URL(req.url, "http://x").pathname))
      if (!fs.existsSync(f)) { res.writeHead(404).end(); return }
      res.writeHead(200, { "content-type": "application/json" }).end(fs.readFileSync(f))
    }).listen(${port}, "127.0.0.1")`], { stdio: "ignore" })
  registryUrl = `http://127.0.0.1:${port}/r/{name}.json`
  for (let i = 0; i < 50; i++) { try { await fetch(registryUrl.replace("{name}", "registry")); break } catch { await new Promise((r) => setTimeout(r, 100)) } }
}

/* the two apps, as each framework's own starter makes them, with shadcn's init on top */
const APPS = {
  vite: {
    css: "src/index.css",
    make() {
      run("npm create vite@latest vite -- --template react-ts --no-interactive")
      const cwd = path.join(work, "vite")
      run("npm install && npm install tailwindcss @tailwindcss/vite && npm install -D @types/node", cwd)
      fs.writeFileSync(path.join(cwd, "src/index.css"), '@import "tailwindcss";\n')
      for (const f of ["tsconfig.json", "tsconfig.app.json"]) {
        const p = path.join(cwd, f)
        const json = JSON.parse(fs.readFileSync(p, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/,(\s*[}\]])/g, "$1"))
        json.compilerOptions = { ...json.compilerOptions, paths: { "@/*": ["./src/*"] } }
        fs.writeFileSync(p, JSON.stringify(json, null, 2))
      }
      fs.writeFileSync(path.join(cwd, "vite.config.ts"), 'import path from "path"\nimport tailwindcss from "@tailwindcss/vite"\nimport react from "@vitejs/plugin-react"\nimport { defineConfig } from "vite"\n\nexport default defineConfig({ plugins: [react(), tailwindcss()], resolve: { alias: { "@": path.resolve(__dirname, "./src") } } })\n')
      return cwd
    },
    page: (cwd, code) => fs.writeFileSync(path.join(cwd, "src/App.tsx"), code),
    build: (cwd) => { run("npx tsc -b", cwd); run("npx vite build", cwd) },
  },
  next: {
    css: "app/globals.css",
    make() {
      run('npx --yes create-next-app@latest next --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --yes --turbopack')
      return path.join(work, "next")
    },
    page: (cwd, code) => fs.writeFileSync(path.join(cwd, "app/page.tsx"), `"use client"\n${code}`),
    build: (cwd) => run("npx next build", cwd),
  },
}

const PAGE = `import * as React from "react"
import { Dial } from "@/components/synthkit/dial"
import { RubberSynth } from "@/components/synthkit/kits/rubber-synth"

export default function App() {
  const [v, setV] = React.useState(40)
  return <main style={{ padding: 40 }}><Dial label="Volume" value={v} onValueChange={setV} /><RubberSynth /></main>
}
`

try {
  for (const [name, app] of Object.entries(APPS)) {
    const fail = (msg) => problems.push(`${name}: ${msg}`)
    step(`${name}: making a fresh app`)
    const cwd = app.make()
    run("npx --yes shadcn@latest init -d -y", cwd)
    const cfg = path.join(cwd, "components.json")
    fs.writeFileSync(cfg, JSON.stringify({ ...JSON.parse(fs.readFileSync(cfg, "utf8")), registries: { "@synthkit": registryUrl } }, null, 2))

    step(`${name}: adding ${PARTS.join(", ")} and ${KIT}`)
    const add = () => run(`npx --yes shadcn@latest add ${[...PARTS, KIT].map((p) => `@synthkit/${p}`).join(" ")} -y -o`, cwd)
    try { add() } catch (e) { fail(`the shadcn command failed:\n${e.stdout}${e.stderr}`); continue }

    /* the imports: each once, the fonts and base theme before any part */
    const lines = () => fs.readFileSync(path.join(cwd, app.css), "utf8").split("\n").filter((l) => l.includes("@synthkit/styles/"))
    const first = lines()
    const want = ["fonts.css", "synthkit.css", ...PARTS.filter((p) => p !== "encoder").map((p) => `${p}.css`)]
    for (const f of want) {
      const n = first.filter((l) => l.includes(`/${f}"`)).length
      if (n !== 1) fail(`${f} is imported ${n} times, not once`)
    }
    const at = (f) => first.findIndex((l) => l.includes(`/${f}"`))
    if (at("synthkit.css") < at("fonts.css") || first.some((l, i) => !/\/(fonts|synthkit)\.css"/.test(l) && i < at("synthkit.css"))) fail("a part's stylesheet comes before the base theme")
    if (!fs.readFileSync(path.join(cwd, "package.json"), "utf8").includes('"@synthkit/styles"')) fail("@synthkit/styles was not installed")

    step(`${name}: adding them again`)
    add()
    if (lines().length !== first.length) fail(`a second run changed the imports from ${first.length} lines to ${lines().length}`)

    step(`${name}: building`)
    app.page(cwd, PAGE)
    try { app.build(cwd) } catch (e) { fail(`the build failed:\n${(e.stdout ?? "").slice(-2000)}${(e.stderr ?? "").slice(-2000)}`) }
    console.log(`  ${first.length} imports: ${first.map((l) => l.match(/styles\/([\w-]+)\.css/)?.[1]).join(", ")}`)
  }
} finally {
  server?.kill()
  if (KEEP) console.log(`kept the apps in ${work}`)
  else fs.rmSync(work, { recursive: true, force: true })
}

if (problems.length) { console.error(`\ninstall: ${problems.length} problem${problems.length > 1 ? "s" : ""}\n${problems.join("\n")}`); process.exit(1) }
console.log(`\ninstall: fresh Vite and Next apps take ${[...PARTS, KIT].join(", ")} from ${LIVE ? "synthkit.dev" : "this registry"} in one command, and build.`)
