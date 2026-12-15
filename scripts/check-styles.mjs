#!/usr/bin/env node
/* Before a deploy: is the @synthkit/styles version the registry asks for on npm, and does it hold the stylesheets and
   fonts as they are now? Every install takes its CSS from that published version, so a stylesheet changed here but not
   published would reach no one, and a registry pinned to an unpublished version would fail to install.
   It builds the package (scripts/styles-package.mjs), downloads the published version and compares every stylesheet
   and font, byte for byte. The package's own package.json and README don't count: they change nothing for a user.
   Run: npm run check:styles (needs the network). */
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { execFileSync } from "node:child_process"

const ROOT = path.resolve(import.meta.dirname, "..")
const PKG = path.join(ROOT, "packages/styles")
const { name, version } = JSON.parse(fs.readFileSync(path.join(PKG, "package.json"), "utf8"))
const fail = (msg) => { console.error(`styles: ${msg}`); process.exit(1) }

execFileSync("node", [path.join(ROOT, "scripts/styles-package.mjs")], { stdio: "ignore" })

/* the version the registry asks for must be this one */
const registry = JSON.parse(fs.readFileSync(path.join(ROOT, "registry.json"), "utf8"))
const asked = registry.items.find((i) => i.name === "synthkit")?.dependencies?.find((d) => d.startsWith(`${name}@`))
if (asked !== `${name}@^${version}`) fail(`registry.json asks for ${asked ?? "no version"}, not ${name}@^${version}. Run node scripts/registry-items.mjs`)

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sk-styles-"))
try {
  try { execFileSync("npm", ["pack", `${name}@${version}`, "--pack-destination", tmp, "--silent"], { stdio: "pipe" }) }
  catch { fail(`${name}@${version} is not on npm. Publish it before deploying: npm publish ./packages/styles --access public`) }
  const tgz = fs.readdirSync(tmp).find((f) => f.endsWith(".tgz"))
  execFileSync("tar", ["-xzf", path.join(tmp, tgz), "-C", tmp])
  const published = path.join(tmp, "package")

  const list = (dir) => fs.readdirSync(dir, { recursive: true }).map(String).filter((f) => /\.(css|woff2)$/.test(f)).sort()
  const here = list(PKG), there = list(published)
  const changed = [
    ...here.filter((f) => !there.includes(f)).map((f) => `${f} (new)`),
    ...there.filter((f) => !here.includes(f)).map((f) => `${f} (removed)`),
    ...here.filter((f) => there.includes(f) && !fs.readFileSync(path.join(PKG, f)).equals(fs.readFileSync(path.join(published, f)))),
  ]
  if (changed.length) fail(`the stylesheets differ from ${name}@${version} on npm: ${changed.join(", ")}.
  Bump the version in packages/styles/package.json, run node scripts/registry-items.mjs,
  then npm publish ./packages/styles --access public, then deploy.`)
  console.log(`styles: ${name}@${version} on npm matches the ${here.length} stylesheets and fonts here, and the registry asks for it.`)
} finally { fs.rmSync(tmp, { recursive: true, force: true }) }
