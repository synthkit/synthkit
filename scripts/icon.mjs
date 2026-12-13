/* The SynthKit icon: a fluted knob seen from straight above, drawn flat. One Signal shape with fourteen rounded
   flutes, and a dark dot for its pointer. Writes public/favicon.svg (also the header logo), the PNGs browsers and
   phones ask for, and favicon.ico. Run: node scripts/icon.mjs */
import fs from "node:fs"
import path from "node:path"
import { chromium } from "playwright"

const SIGNAL = "#f74807", DOT = "#1c1c1e"
const CX = 50, CY = 50, R = 46, FLUTES = 14, DEPTH = 0.11, N = 360
/* the outline: the radius dips by DEPTH between flutes, each flute a rounded lobe */
let d = ""
for (let i = 0; i < N; i++) {
  const t = (2 * Math.PI * i) / N, r = R * (1 - DEPTH + DEPTH * Math.pow(Math.abs(Math.cos((FLUTES * t) / 2)), 0.55))
  d += `${i ? "L" : "M"}${(CX + r * Math.sin(t)).toFixed(1)} ${(CY - r * Math.cos(t)).toFixed(1)}`
}
/* the pointer dot sits toward the top right, at 42 degrees */
const A = (42 * Math.PI) / 180, PR = 22
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<path d="${d}Z" fill="${SIGNAL}"/>
<circle cx="${(CX + PR * Math.sin(A)).toFixed(1)}" cy="${(CY - PR * Math.cos(A)).toFixed(1)}" r="6.4" fill="${DOT}"/>
</svg>
`
const root = path.resolve(import.meta.dirname, ".."), out = path.join(root, "public")
fs.mkdirSync(out, { recursive: true })
fs.writeFileSync(path.join(out, "favicon.svg"), svg)

/* PNGs: a 32px favicon for browsers without SVG favicons, and a 180px icon for phones' home screens on the page's
   own background, since iOS fills transparency with black */
const b = await chromium.launch(), p = await b.newPage()
for (const [file, size, bg, pad] of [["favicon-32.png", 32, "transparent", 0], ["apple-touch-icon.png", 180, "#e7e4df", 22]]) {
  await p.setViewportSize({ width: size, height: size })
  await p.setContent(`<body style="margin:0;background:${bg};display:grid;place-items:center;width:${size}px;height:${size}px">${svg.replace("<svg ", `<svg width="${size - pad * 2}" height="${size - pad * 2}" `)}</body>`)
  await p.screenshot({ path: path.join(out, file), omitBackground: bg === "transparent" })
}
await b.close()
/* favicon.ico: what a browser asks for at the site's root when a page names no icon of its own, as a Showcase build
   served from another project does. An .ico may hold a PNG as it is: a six-byte header, one sixteen-byte entry, then
   the 32px PNG. */
const png = fs.readFileSync(path.join(out, "favicon-32.png")), head = Buffer.alloc(22)
head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4)            // an icon file, holding one image
head.writeUInt8(32, 6); head.writeUInt8(32, 7)                // 32 by 32
head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12)         // one plane, 32 bits a pixel
head.writeUInt32LE(png.length, 14); head.writeUInt32LE(22, 18) // the PNG's length, and where it starts
fs.writeFileSync(path.join(out, "favicon.ico"), Buffer.concat([head, png]))
console.log("wrote public/favicon.svg, favicon-32.png, apple-touch-icon.png, favicon.ico")
