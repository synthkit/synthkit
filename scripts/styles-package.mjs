/* The @synthkit/styles npm package (packages/styles): the parts' stylesheets and the typefaces, so the shadcn command
   can import them by name. A path into the user's own project differs by framework (src/styles in Vite, styles in
   Next), and a registry item can write only one import line; a package name resolves the same everywhere.
   Its sources stay where the site reads them: registry/synthkit/styles (the base theme as synthkit.css, a part's as
   <part>.css) and the site's own typefaces, public/fonts with their @font-face rules in src/fonts.css (all but the
   docs' own IBM Plex Mono). This copies them into the package; package.json, README.md and OFL.txt are its own.
   Run: node scripts/styles-package.mjs, then npm publish packages/styles --access public. */
import fs from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "..")
const OUT = path.join(ROOT, "packages/styles")
const STYLES = path.join(ROOT, "registry/synthkit/styles")

/* clear what this wrote last time, keeping the package's own files */
for (const f of fs.readdirSync(OUT)) if (f.endsWith(".css") || f === "fonts") fs.rmSync(path.join(OUT, f), { recursive: true })

fs.copyFileSync(path.join(STYLES, "synthkit.css"), path.join(OUT, "synthkit.css"))
const parts = fs.readdirSync(path.join(STYLES, "synthkit")).filter((f) => f.endsWith(".css"))
for (const f of parts) fs.copyFileSync(path.join(STYLES, "synthkit", f), path.join(OUT, f))

const faces = fs.readFileSync(path.join(ROOT, "src/fonts.css"), "utf8").split("\n").filter((l) => l.startsWith("@font-face") && !l.includes("IBM Plex"))
fs.mkdirSync(path.join(OUT, "fonts"))
for (const l of faces) { const f = /url\(\/fonts\/([^)]+)\)/.exec(l)[1]; fs.copyFileSync(path.join(ROOT, "public/fonts", f), path.join(OUT, "fonts", f)) }
fs.writeFileSync(path.join(OUT, "fonts.css"), [
  "/* SynthKit's typefaces: Archivo, Azeret Mono, Major Mono Display and Doto, the Latin part of each as Google Fonts",
  "   cuts it. A browser fetches a file only when the page uses a character in its range. SIL Open Font License (OFL.txt). */",
  ...faces.map((l) => l.replace(/url\(\/fonts\//g, "url(./fonts/")), "",
].join("\n"))

console.log(`packages/styles: synthkit.css, fonts.css (${faces.length} faces), ${parts.length} part stylesheets`)
