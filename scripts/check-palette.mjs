#!/usr/bin/env node
/* Checks the palette and the scenes against the colour rules. COLORS (synthkit.tsx) and the CSS tokens must agree, the lightness
   values must be true OKLab L, the order must be the neutrals and then the deep colours light to dark, then the landmarks warm to cool, every landmark must sit clear of every light tone,
   and every pair of neutrals must be told apart. Run: npm run check:palette */
import { readFileSync, readdirSync } from "node:fs"

const TONE_GAP = 0.11 // landmark ↔ light tone, OKLab distance
/* The two oranges are allowed near the warm tones: a punchy orange can't be told from the active tone
   by colour alone. Each exception names its colour and the tones it may sit near; every other pair keeps TONE_GAP. */
const NEAR_TONE = { tangerine: ["active"], signal: ["active", "alert"] }
const NEUTRAL_GAP = 0.05 // neutral ↔ neutral
const L_TOLERANCE = 0.005
const TEXT_CONTRAST = 4.5 // WCAG AA: every printed word, at the faintest text opacity, on every colour
const TEXT_OPACITY = 0.85 // the faintest print opacity in synthkit.css (shortcuts, secondary legends, unchosen positions)
const LIGHT_FROM = 0.62

const ts = readFileSync(new URL("../registry/synthkit/lib/synthkit.tsx", import.meta.url), "utf8")
const css = readFileSync(new URL("../registry/synthkit/styles/synthkit.css", import.meta.url), "utf8")
const stage = readFileSync(new URL("../registry/synthkit/ui/stage.tsx", import.meta.url), "utf8")

const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
function oklab(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}
const gam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
function fromOklab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((v) => Math.min(1, Math.max(0, gam(v))))
}
/** The ink synthkit.css derives for a colour: 90% toward black on a light colour, 95% toward white on a dark one. */
function ink(hex, l) {
  const A = oklab(hex), [t, to] = l >= LIGHT_FROM ? [0.9, [0, 0, 0]] : [0.95, [1, 0, 0]]
  return fromOklab(A.map((v, i) => v * (1 - t) + to[i] * t))
}
const luminance = (c) => { const [r, g, b] = c.map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const contrast = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
const dist = (a, b) => { const A = oklab(a), B = oklab(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) }

const colors = [...ts.matchAll(/^\s+(\w+): \{ name: "[^"]+", hex: "(#[0-9a-f]{6})", l: ([\d.]+), neutral: (true|false)(, deep: true)? \}/gm)]
  .map(([, key, hex, l, neutral, deep]) => ({ key, hex, l: +l, neutral: neutral === "true", deep: !!deep }))
const token = (name) => css.match(new RegExp(`--sk-${name}:(#[0-9a-fA-F]{6})`))?.[1]?.toLowerCase()
const coreL = (name) => css.match(new RegExp(`\\.sk\\[data-color=${name}\\]\\{--sk-core:var\\(--sk-${name}\\);--sk-core-l:([\\d.]+)\\}`))?.[1]
const tones = Object.fromEntries(["active", "alert", "attention", "mode", "ok", "plain"].map((t) => [t, token(t)]))

const errors = []
if (colors.length !== 19) errors.push(`Expected 19 colours in COLORS, found ${colors.length}.`)
colors.forEach((c, i) => {
  if (token(c.key) !== c.hex) errors.push(`${c.key}: COLORS has ${c.hex}, CSS token --sk-${c.key} has ${token(c.key) ?? "nothing"}.`)
  if (coreL(c.key) == null) errors.push(`${c.key}: no .sk[data-color=${c.key}] rule setting --sk-core and --sk-core-l.`)
  else if (+coreL(c.key) !== c.l) errors.push(`${c.key}: COLORS l is ${c.l}, CSS --sk-core-l is ${coreL(c.key)}.`)
  const L = oklab(c.hex)[0]
  if (Math.abs(L - c.l) > L_TOLERANCE) errors.push(`${c.key}: l is ${c.l}, but ${c.hex} measures ${L.toFixed(3)}.`)
})
/* order: neutrals, then deep colours, each light to dark; then landmarks warm to cool (yellow to red, then green to blue) */
const kind = (c) => (c.neutral ? 0 : c.deep ? 1 : 2)
const hue = (c) => { const [, a, b] = oklab(c.hex); return ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 }
const WARM_BELOW = 100 // hue in degrees: red, orange and yellow sit below; green and blue above
const warmth = (c) => (hue(c) < WARM_BELOW ? -hue(c) : hue(c)) // rises from yellow round to red, then from green to blue
colors.forEach((c, i) => {
  const p = colors[i - 1]
  if (!p) return
  if (kind(p) > kind(c)) errors.push(`${c.key} comes after ${p.key}: list COLORS as neutrals, then deep colours, then landmarks.`)
  else if (kind(p) === kind(c) && kind(c) < 2 && p.l < c.l) errors.push(`${c.key} is lighter than ${p.key}: keep the neutrals and the deep colours light to dark.`)
  else if (kind(p) === kind(c) && kind(c) === 2 && warmth(p) > warmth(c)) errors.push(`${c.key} is warmer than ${p.key}: keep the landmarks warm to cool.`)
})
for (const c of colors) {
  const body = rgb(c.hex), print = ink(c.hex, c.l).map((v, i) => v * TEXT_OPACITY + body[i] * (1 - TEXT_OPACITY))
  const r = contrast(print, body)
  if (r < TEXT_CONTRAST) errors.push(`${c.key}: print at ${TEXT_OPACITY * 100}% is ${r.toFixed(2)}:1; text needs ${TEXT_CONTRAST}:1.`)
}
for (const c of colors.filter((c) => !c.neutral))
  for (const [t, hex] of Object.entries(tones)) {
    if (NEAR_TONE[c.key]?.includes(t)) continue
    const d = dist(c.hex, hex)
    if (d < TONE_GAP) errors.push(`${c.key} is ${d.toFixed(3)} from the ${t} tone; landmarks need ${TONE_GAP}.`)
  }
const neutrals = colors.filter((c) => c.neutral)
neutrals.forEach((a, i) => neutrals.slice(i + 1).forEach((b) => {
  const d = dist(a.hex, b.hex)
  if (d < NEUTRAL_GAP) errors.push(`${a.key} and ${b.key} are ${d.toFixed(3)} apart; neutrals need ${NEUTRAL_GAP}.`)
}))

/* scenes: each has a token, its l is the token's measured lightness, and they're listed light to dark */
const scenes = [...stage.matchAll(/^\s+(\w+): \{ name: "[^"]+", l: ([\d.]+) \}/gm)].map(([, key, l]) => ({ key, l: +l }))
if (!scenes.length) errors.push("No SCENES found in stage.tsx.")
scenes.forEach((c, i) => {
  const hex = token(c.key)
  if (!hex) errors.push(`scene ${c.key}: no --sk-${c.key} token.`)
  else if (Math.abs(oklab(hex)[0] - c.l) > L_TOLERANCE) errors.push(`scene ${c.key}: l is ${c.l}, but ${hex} measures ${oklab(hex)[0].toFixed(3)}.`)
  if (i && scenes[i - 1].l < c.l) errors.push(`scene ${c.key} is lighter than ${scenes[i - 1].key}: keep SCENES light to dark.`)
})

/* no unprefixed colour or finish variables: in a page, --ink and friends may be the page's own and win silently */
const OLD = /var\(--(core-l|core|up|dn|lc|cast|cove|rim|lt|ink|cf|cfi|hi|lo|fhi|flo|wall|spec|ss|sh|tb|tf|gt|gk|blend|shift)\b/
for (const f of [...readdirSync(new URL("../registry/synthkit/ui/", import.meta.url))].map((n) => `ui/${n}`).concat(["lib/synthkit.tsx", "styles/synthkit.css"], readdirSync(new URL("../registry/synthkit/styles/synthkit/", import.meta.url)).filter((n) => n.endsWith(".css")).map((n) => `styles/synthkit/${n}`))) {
  const text = readFileSync(new URL(`../registry/synthkit/${f}`, import.meta.url), "utf8")
  text.split("\n").forEach((line, i) => { const m = line.match(OLD); if (m) errors.push(`${f}:${i + 1} uses ${m[0]}); colour variables are --sk-*.`) })
  /* every variable is a token or derived value (--sk-*) or a part's private working (--_*): a bare --r or --p could be the page's own */
  const BARE = f.endsWith(".css") ? /(?<![\w-])--(?!sk-|_)[A-Za-z][\w-]*/g : /["'`(]--(?!sk-|_)[A-Za-z][\w-]*/g
  text.split("\n").forEach((line, i) => { for (const m of line.matchAll(BARE)) errors.push(`${f}:${i + 1} uses ${m[0]}; name it --sk-* or --_*.`) })
}

if (errors.length) { console.error(`Palette check failed:\n- ${errors.join("\n- ")}`); process.exit(1) }
console.log(`Palette check passed: ${colors.length} colours and ${scenes.length} scenes, landmarks ≥ ${TONE_GAP} from every tone (bar the named orange exceptions), neutrals ≥ ${NEUTRAL_GAP} apart, print ≥ ${TEXT_CONTRAST}:1 on every colour.`)
