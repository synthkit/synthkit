/* The SynthKit icon: an ochre knob seen from straight above, its spun-metal top lit by the default sun (top
   left), with a black pointer. Writes public/favicon.svg (also the header logo) and the PNGs browsers and phones ask
   for. Run: node scripts/icon.mjs */
import fs from "node:fs"
import path from "node:path"
import { chromium } from "playwright"

const OCHRE = [0xde, 0x9a, 0x16], HI = [0xf6, 0xcf, 0x6e], LO = [0xa8, 0x6c, 0x08]
const SUN = 315, CX = 50, CY = 50, R = 46, N = 96
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const hex = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("")
const rad = (deg) => ((deg - 90) * Math.PI) / 180
const pt = (deg, r) => `${(CX + r * Math.cos(rad(deg))).toFixed(2)} ${(CY + r * Math.sin(rad(deg))).toFixed(2)}`

/* spun metal: light streaks toward the sun and, fainter, away from it; dark across */
const tone = (deg) => {
  const d = ((deg - SUN) * Math.PI) / 180, v = 0.5 * Math.cos(2 * d) + 0.28 * Math.cos(d)
  return v >= 0 ? mix(OCHRE, HI, Math.min(1, v)) : mix(OCHRE, LO, Math.min(1, -v * 1.1))
}
let wedges = ""
for (let i = 0; i < N; i++) {
  const a0 = (i / N) * 360, a1 = ((i + 1) / N) * 360 + 1.5
  wedges += `<path d="M${CX} ${CY}L${pt(a0, R)}A${R} ${R} 0 0 1 ${pt(a1, R)}Z" fill="${hex(tone((a0 + a1) / 2))}"/>`
}
const pointer = 14
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<defs><clipPath id="k"><circle cx="${CX}" cy="${CY}" r="${R}"/></clipPath>
<radialGradient id="e" cx=".5" cy=".5" r=".5"><stop offset=".86" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#5a3800" stop-opacity=".45"/></radialGradient></defs>
<g clip-path="url(#k)">${wedges}<circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#e)"/></g>
<circle cx="${CX}" cy="${CY}" r="${R - 0.6}" fill="none" stroke="#6b4300" stroke-opacity=".55" stroke-width="1.2"/>
<line x1="${pt(pointer, 9).replace(" ", '" y1="')}" x2="${pt(pointer, R - 9).replace(" ", '" y2="')}" stroke="#141414" stroke-width="8.5" stroke-linecap="round"/>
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
console.log("wrote public/favicon.svg, favicon-32.png, apple-touch-icon.png")
