"use client"
/* Display scenes on the vfd and lcd faces. Both light only what is printed on their glass: every segment,
   mark and word is always there, faint when off, and motion is which ones light. Each scene is drawn once, wide, in a
   400 by 200 box, and fitted to a panel or a large screen. A short or tall screen shows the drawing's main object (a
   crop of it) beside or above the scene's readouts, set at the glass's own size. */
import * as React from "react"
import { GLYPHS, type GlyphName } from "@/lib/glyphs"
import { PATCHES, level, DRUMS, BREAK, RUNES, REDUCED, SCENE_INFO, shapeOf, useSceneTime, type Scene } from "@/components/synthkit/display-scenes"

type Draw = (t: number, id: string) => React.ReactNode

const TAU = Math.PI * 2
const OFF = "sk-vfd-off"
const pol = (cx: number, cy: number, r: number, a: number) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const
type K = React.Key | undefined

/* ---------- printed glass ---------- */
/** A piece of the glass, lit or faint. */
const Seg = ({ on, children, k }: { on: boolean; children: React.ReactNode; k?: K }) => <g key={k} className={on ? undefined : OFF}>{children}</g>
const box = (x: number, y: number, w: number, h: number, on: boolean, k?: K, r = 2) => <rect key={k} x={x} y={y} width={w} height={h} rx={r} className={on ? undefined : OFF} />
const line = (d: string, on: boolean, w = 2.5, k?: K) => <path key={k} d={d} className={on ? undefined : OFF} style={{ fill: "none", stroke: "currentColor", strokeWidth: w, strokeLinecap: "round", strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" }} />
const print = (x: number, y: number, t: string, on = false, a: "start" | "middle" | "end" = "start", size = 13, k?: K) => <text key={k} className="sk-vfd-print" data-on={on ? "" : undefined} x={x} y={y} textAnchor={a} style={{ fontSize: size }}>{t}</text>
/** An annular sector, as one segment. */
const sector = (cx: number, cy: number, r0: number, r1: number, a0: number, a1: number, on: boolean, k?: K) => {
  const p = (r: number, a: number) => pol(cx, cy, r, a).join(" "), large = a1 - a0 > Math.PI ? 1 : 0
  return <path key={k} d={`M ${p(r1, a0)} A ${r1} ${r1} 0 ${large} 1 ${p(r1, a1)} L ${p(r0, a1)} A ${r0} ${r0} 0 ${large} 0 ${p(r0, a0)} Z`} className={on ? undefined : OFF} />
}
/** One of our glyphs as a lit or faint icon, in a tone when lit. */
const icon = (name: GlyphName, x: number, y: number, size: number, on: boolean, tone?: string, k?: K) =>
  <g key={k} className="sk-lcd-icon" data-on={on ? "" : undefined} data-tone={on ? tone : undefined} transform={`translate(${x} ${y}) scale(${size / 24})`}>{GLYPHS[name]}</g>

/* ---------- seven-segment digits, every segment drawn ---------- */
const SEGS: Record<string, [number, number, number, number]> = { a: [2.4, 0.4, 7.2, 2.2], b: [9.4, 2.4, 2.2, 6.7], c: [9.4, 10.9, 2.2, 6.7], d: [2.4, 17.4, 7.2, 2.2], e: [0.4, 10.9, 2.2, 6.7], f: [0.4, 2.4, 2.2, 6.7], g: [2.4, 8.9, 7.2, 2.2] }
const SEV: Record<string, string> = { "0": "abcdef", "1": "bc", "2": "abdeg", "3": "abcdg", "4": "bcfg", "5": "acdfg", "6": "acdefg", "7": "abc", "8": "abcdefg", "9": "abcdfg", "-": "g", " ": "", A: "abcefg", b: "cdefg", C: "adef", d: "bcdeg", E: "adefg", F: "aefg", G: "acdef", H: "bcefg", L: "def", P: "abefg", r: "eg", S: "acdfg", t: "defg", U: "bcdef", n: "ceg", o: "cdeg" }
function digits(text: string, x: number, y: number, h: number, a: "start" | "middle" | "end" = "start") {
  const s = h / 20, adv = 14.5, w = [...text].reduce((v, c) => v + (c === ":" ? 5 : c === "." ? 0 : adv), 0) * s
  let cx = a === "end" ? x - w : a === "middle" ? x - w / 2 : x
  return <g>{[...text].map((ch, i) => {
    if (ch === ".") return <circle key={i} cx={cx - 1.6 * s} cy={y + 18.6 * s} r={1.3 * s} />
    if (ch === ":") { const g = <g key={i}><circle cx={cx + 2 * s} cy={y + 6.5 * s} r={1.2 * s} /><circle cx={cx + 1.2 * s} cy={y + 13.5 * s} r={1.2 * s} /></g>; cx += 5 * s; return g }
    const on = SEV[ch] ?? "", g = <g key={i} transform={`translate(${cx} ${y}) scale(${s}) skewX(-7)`}>{Object.entries(SEGS).map(([k, [rx, ry, ww, hh]]) => <rect key={k} x={rx} y={ry} width={ww} height={hh} rx={1.1} className={on.includes(k) ? undefined : OFF} />)}</g>
    cx += adv * s; return g
  })}</g>
}

/* ---------- a 5x7 dot matrix, our own letterforms ---------- */
const DM: Record<string, string> = {
  "0": "01110100011001110101110011000101110", "1": "00100011000010000100001000010001110", "2": "01110100010000100010001000100011111", "3": "11110000010000101110000010000111110",
  "4": "00010001100101010010111110001000010", "5": "11111100001111000001000011000101110", "6": "00110010001000011110100011000101110", "7": "11111000010001000100010000100001000",
  "8": "01110100011000101110100011000101110", "9": "01110100011000101111000010001001100", A: "01110100011000111111100011000110001", B: "11110100011000111110100011000111110",
  C: "01110100011000010000100001000101110", D: "11100100101000110001100011001011100", E: "11111100001000011110100001000011111", F: "11111100001000011110100001000010000",
  G: "01110100011000010111100011000101111", H: "10001100011000111111100011000110001", I: "01110001000010000100001000010001110", J: "00111000100001000010000101001001100",
  K: "10001100101010011000101001001010001", L: "10000100001000010000100001000011111", M: "10001110111010110101100011000110001", N: "10001100011100110101100111000110001",
  O: "01110100011000110001100011000101110", P: "11110100011000111110100001000010000", Q: "01110100011000110001101011001001101", R: "11110100011000111110101001001010001",
  S: "01111100001000001110000010000111110", T: "11111001000010000100001000010000100", U: "10001100011000110001100011000101110", V: "10001100011000110001100010101000100",
  W: "10001100011000110101101011010101010", X: "10001100010101000100010101000110001", Y: "10001100010101000100001000010000100", Z: "11111000010001000100010001000011111",
  " ": "00000000000000000000000000000000000", ".": "00000000000000000000000000110001100", "-": "00000000000000011111000000000000000", "/": "00001000100001000100010000100010000",
  ":": "00000011000110000000011000110000000", "%": "11001110100001000100010000101110011", "+": "00000001000010011111001000010000000",
}
/** Words in the dot matrix: each character 5 by 7 dots, every dot drawn, the unlit ones faint. */
function dm(text: string, x: number, y: number, c: number, len = text.length) {
  const out: React.ReactNode[] = [], t = text.toUpperCase().padEnd(len, " ")
  for (let i = 0; i < len; i++) { const g = DM[t[i]] ?? DM[" "]; for (let k = 0; k < 35; k++) out.push(<rect key={`${i}-${k}`} x={x + i * 6 * c + (k % 5) * c} y={y + Math.floor(k / 5) * c} width={c * 0.78} height={c * 0.78} rx={c * 0.15} className={g[k] === "1" ? undefined : OFF} />) }
  return <g>{out}</g>
}
const DAILY = (t: number, rate: number) => Math.floor(t * rate)
function pluck(t: number) {
  const P = 6, n = Math.floor(t / P), tau = t % P, on = 4.6, c0 = [14, -9, 22, -16, 7, -24][n % 6]
  const goal = (q: number) => c0 * Math.exp(-q / 1.1) + 0.8 * Math.sin(q * 5.3) * Math.exp(-q / 2)
  const damp = (q: number) => Math.exp(-6 * q) * (Math.cos(11 * q) + 0.55 * Math.sin(11 * q))
  const sig = tau < on, g = sig ? goal(tau) : -50, v = Math.max(-54, sig ? goal(tau) + (-50 - goal(0)) * damp(tau) : -50 + (goal(on) + 50) * damp(tau - on))
  return { v, g, sig, ok: sig && Math.abs(g) <= 2, note: ["E2", "A2", "D3", "G3", "B3", "E4"][n % 6] }
}
const heights = (n: number) => Array.from({ length: n }, (_, i) => Math.max(...BREAK.slice(Math.floor((i / n) * BREAK.length), Math.floor(((i + 1) / n) * BREAK.length)).map(Math.abs)))

/* ======================= vfd: a hi-fi readout ======================= */
const V: Record<string, Draw> = {
  transport: (t) => { const f = DAILY(t, 8), pos = Math.floor(134 + t)
    const reel = (cx: number, dir: number) => <g>{Array.from({ length: 8 }, (_, k) => sector(cx, 92, 20, 32, (k / 8) * TAU + 0.08, ((k + 1) / 8) * TAU - 0.08, ((k - dir * f) % 4 + 4) % 4 === 0, k))}<circle cx={cx} cy={92} r={7} /></g>
    return <>{reel(62, 1)}{reel(156, 1)}{line("M 62 132 H 156", true, 2)}{line("M 42 132 Q 32 132 32 122 M 176 132 Q 186 132 186 122", true, 2)}
      {print(20, 28, "NORMAL", true)}{print(96, 28, "HIGH")}{print(150, 28, "METAL")}{print(20, 168, "NR", true)}{print(56, 168, "REV")}
      {print(386, 28, "COUNTER", false, "end")}{digits(String(pos % 10000).padStart(4, "0"), 386, 40, 50, "end")}
      {[["M 232 118 l 12 -8 v 16 z M 244 118 l 12 -8 v 16 z", false], ["M 274 110 v 16 l -12 -8 z", false], ["M 290 110 h 14 v 14 h -14 z", false], ["M 322 110 v 16 l 12 -8 z", true], ["M 346 110 v 16 l 12 -8 z M 358 110 v 16 l 12 -8 z", false]].map(([d, on], i) => <path key={i} d={d as string} className={on ? undefined : OFF} />)}
      {print(232, 168, "REC")}{print(274, 168, "PLAY", true)}{print(340, 168, "LOOP", Math.floor(t) % 2 === 0)}</> },
  browser: (t) => { const n = PATCHES.length, sel = Math.floor(t / 2.4) % n, flick = (t / 2.4) % 1 < 0.2
    return <>{print(20, 30, "PRESET")}{digits(String(sel + 1).padStart(2, "0"), 20, 44, 62)}
      {line("M 112 52 l 8 -10 l 8 10", flick, 2.5)}{line("M 112 100 l 8 10 l 8 -10", false, 2.5)}
      {dm(PATCHES[sel], 146, 52, 3.6, 11)}
      {["A", "B", "C", "D"].map((b, i) => print(146 + i * 26, 30, b, i === 1, "start", 13, b))}{print(250, 30, "BANK", false)}
      {["KEYS", "PAD", "BASS", "LEAD", "FX"].map((c, i) => print(20 + i * 74, 168, c, i === sel % 5, "start", 13, c))}
      {print(386, 30, "MEMORY", true, "end")}</> },
  levels: (t) => { const f = t * 9, v = [level(0.62, f, 0), level(0.58, f, 1)], pk = [0, 1].map((i) => Math.max(...[0, 1, 2, 3, 4, 5].map((k) => level([0.62, 0.58][i], f - k * 0.8, i)))), N = 26, x0 = 52, w = 11, gap = 2.4
    const dbs: [string, number][] = [["-40", 0], ["-20", 0.3], ["-10", 0.55], ["-6", 0.68], ["-3", 0.8], ["0", 0.88], ["+3", 1]]
    return <>{dbs.map(([d, q]) => print(x0 + q * (N - 1) * (w + gap) + w / 2, 40, d, false, "middle", 12, d))}
      {[0, 1].map((ch) => { const y = ch ? 112 : 64, lit = Math.round(v[ch] * N), p = Math.min(N - 1, Math.round(pk[ch] * N) - 1)
        return <g key={ch}>{print(20, y + 22, ch ? "R" : "L", true)}{Array.from({ length: N }, (_, i) => box(x0 + i * (w + gap), y + (i >= N * 0.88 ? -4 : 0), w, i >= N * 0.88 ? 34 : 26, i < lit || i === p, i))}</g> })}
      {print(20, 178, "PEAK HOLD", true)}{print(386, 178, "OVER", Math.max(...pk) > 0.95, "end")}</> },
  sequencer: (t) => { const ph = DAILY(t, 4), step = ph % 16, x0 = 92, cw = 18.5
    return <>{print(20, 28, "PATTERN")}{dm("A", 104, 15, 2.4)}{print(386, 28, "BPM", false, "end")}{digits("124", 340, 14, 22, "end")}
      {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M ${x0 + i * cw + 7} 50 l 5 7 l -10 0 z`} transform={`translate(-2 0)`} className={i === step ? undefined : OFF} />)}
      {DRUMS.map(([name, st], r) => { const y = 64 + r * 30; return <g key={name}>{print(20, y + 17, name, st[step])}{st.map((on, i) => box(x0 + i * cw + Math.floor(i / 4) * 3, y, cw - 4, 22, on, i))}</g> })}</> },
  sampler: (t) => { const n = 48, hs = heights(n), f = t * 1.1, seq = [0, 5, 2, 7, 1, 4, 6, 3], s = seq[Math.floor(f) % 8], x0 = 20, bw = 7.6
    return <>{print(20, 28, "SLICE")}{digits(String(s + 1), 92, 12, 26)}{print(386, 28, "SEC", false, "end")}{digits(((s * 0.24) + (f % 1) * 0.24).toFixed(2), 346, 12, 26, "end")}
      {hs.map((h, i) => { const hh = 8 + h * 74, slice = Math.floor(i / 6); return box(x0 + i * bw, 120 - hh / 2, bw - 2.4, hh, slice === s, i, 1.5) })}
      {Array.from({ length: 8 }, (_, i) => box(x0 + i * 6 * bw, 170, 6 * bw - 4, 6, i === s, `s${i}`))}</> },
  tuner: (t) => { const p = pluck(t), N = 25, x0 = 130, w = 8.4, gap = 2.2, at = Math.round(((Math.max(-54, Math.min(54, p.v)) + 50) / 100) * (N - 1))
    return <>{dm(p.note.slice(0, 1), 22, 46, 10)}{dm(p.note.slice(1), 80, 82, 5)}
      {Array.from({ length: N }, (_, i) => { const mid = i === 12, h = mid ? 56 : i % 4 === 0 ? 44 : 36; return box(x0 + i * (w + gap), 100 - h / 2, w, h, i === at || (mid && p.ok), i) })}
      <path d="M 108 90 l 12 10 l -12 10 z" className={p.sig && p.g < -2 ? undefined : OFF} /><path d="M 396 90 l -12 10 l 12 10 z" className={p.sig && p.g > 2 ? undefined : OFF} />
      {print(x0, 160, "-50")}{print(x0 + 12 * (w + gap) + w / 2, 160, "0", true, "middle")}{print(x0 + 24 * (w + gap) + w, 160, "+50", false, "end")}
      {print(20, 178, "TUNE", p.ok)}{print(386, 30, "440 HZ", true, "end")}</> },
  solar: (t) => { const cx = 118, cy = 100, rings = [[30, 12, 1.6], [54, 18, 1], [80, 24, 0.6]] as const
    return <>{<circle cx={cx} cy={cy} r={14} />}{rings.map(([r, n, sp], ri) => { const at = Math.floor(((t * sp * 0.4) % 1) * n); return <g key={ri}>{Array.from({ length: n }, (_, k) => sector(cx, cy, r - 5, r + 5, (k / n) * TAU + 0.06, ((k + 1) / n) * TAU - 0.06, k === at, k))}</g> })}
      {print(230, 40, "ORBIT")}{["INNER", "MIDDLE", "OUTER"].map((o, i) => print(230, 70 + i * 22, o, true, "start", 13, o))}
      {print(386, 40, "DAY", false, "end")}{digits(String(Math.floor(t * 4) % 1000).padStart(3, "0"), 386, 116, 44, "end")}</> },
  scope: (t) => { const bands = 16, rows = 10, x0 = 24, bw = 20.5, f = t * 9
    return <>{print(20, 26, "SPECTRUM", true)}{print(386, 26, "DB", false, "end")}
      {Array.from({ length: bands }, (_, b) => { const v = level(0.75 - b * 0.025, f, b) * (1 - Math.abs(b - 5) * 0.03), lit = Math.round(v * rows), pk = Math.min(rows - 1, Math.round(Math.max(...[0, 1, 2, 3].map((k) => level(0.75 - b * 0.025, f - k, b))) * rows) - 1)
        return <g key={b}>{Array.from({ length: rows }, (_, r) => box(x0 + b * bw, 156 - r * 12.4, bw - 4, 9, r < lit || r === pk, r, 1.5))}</g> })}
      {["31", "125", "500", "2K", "8K", "16K"].map((hz, i) => print(x0 + [0, 3, 6, 9, 13, 15][i] * bw + (bw - 4) / 2, 186, hz, false, "middle", 12, hz))}</> },
  radar: (t) => { const cx = 110, cy = 100, n = 16, sweep = Math.floor(((t * 0.35) % 1) * n), blips = [[0.5, 2], [0.8, 6], [0.3, 9], [0.7, 12], [0.9, 14]] as const
    return <>{[0, 1, 2].map((ri) => <g key={ri}>{Array.from({ length: n }, (_, k) => sector(cx, cy, 24 + ri * 28, 46 + ri * 28, (k / n) * TAU - Math.PI / 2 + 0.04, ((k + 1) / n) * TAU - Math.PI / 2 - 0.04, k === sweep, k))}</g>)}
      <circle cx={cx} cy={cy} r={8} />
      {blips.map(([r, s], i) => { const a = ((s + 0.5) / n) * TAU - Math.PI / 2, [x, y] = pol(cx, cy, 28 + r * 70, a), age = (sweep - s + n) % n; return <circle key={i} cx={x} cy={y} r={4} className={age < 4 ? undefined : OFF} /> })}
      {print(240, 40, "TARGETS")}{digits(String(blips.filter(([, s]) => (sweep - s + n) % n < 4).length).padStart(2, "0"), 386, 30, 44, "end")}
      {print(240, 120, "RANGE")}{digits("12", 386, 108, 30, "end")}{print(240, 178, "SWEEP", true)}</> },
  terrain: (t) => <g transform="translate(12 12)">{seismograph(t, 376, 176)}</g>,
  spell: (t) => {
    /* Summoning: seven runes light round a bold circle and the star's lines join them; when it is bound, an eye opens
       in the middle, looks left and right, blinks and closes. Then it begins again. */
    const T = 8.5, tc = t % T, n = 7, lit = Math.min(n, Math.floor(tc / 0.5)), bound = tc >= 3.5 && tc < 7.4, cx = 112, cy = 100, R = 82
    const pts = Array.from({ length: n }, (_, i) => pol(cx, cy, R, -Math.PI / 2 + (i / n) * TAU)), order = Array.from({ length: n }, (_, k) => (k * 3) % n)
    const eye = tc < 3.5 || tc >= 7.4 ? "shut" : tc < 3.8 || (tc >= 6.3 && tc < 6.45) || tc >= 7.1 ? "half" : "open"
    const look = tc >= 4.6 && tc < 5.3 ? -9 : tc >= 5.3 && tc < 6.0 ? 9 : 0, spark = tc >= 3.5 && tc < 4.2
    return <>{<circle cx={cx} cy={cy} r={R} style={{ fill: "none", stroke: "currentColor", strokeWidth: 3 }} className={bound ? undefined : OFF} />}
      {order.map((a, k) => { const b = order[(k + 1) % n]; return line(`M ${pts[a].join(" ")} L ${pts[b].join(" ")}`, k < lit - 1 || bound, 2.4, k) })}
      {pts.map(([x, y], i) => { const on = order.indexOf(i) < lit || bound; return <g key={`r${i}`}><circle cx={x} cy={y} r={13} style={{ fill: "#000" }} /><Seg on={on}>{RUNES[i].flatMap((row, ry) => [...row].map((c, rx) => c === "1" ? <rect key={`${ry}${rx}`} x={x - 6.5 + rx * 4.5} y={y - 11 + ry * 4.5} width={3.6} height={3.6} rx={0.8} /> : null))}</Seg></g> })}
      <circle cx={cx} cy={cy} r={30} style={{ fill: "#000" }} />
      <Seg on={eye === "shut"}>{line(`M ${cx - 22} ${cy} q 22 10 44 0`, true, 3)}{line(`M ${cx - 12} ${cy + 6} l -3 6 M ${cx} ${cy + 8} v 7 M ${cx + 12} ${cy + 6} l 3 6`, true, 2)}</Seg>
      <Seg on={eye === "half"}>{line(`M ${cx - 22} ${cy} q 22 -8 44 0 q -22 10 -44 0`, true, 3)}</Seg>
      <Seg on={eye === "open"}>{line(`M ${cx - 26} ${cy} q 26 -26 52 0 q -26 26 -52 0`, true, 3)}</Seg>
      {[-9, 0, 9].map((dx) => <g key={dx} className={eye === "open" && look === dx ? undefined : OFF}><circle cx={cx + dx} cy={cy} r={9} style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.6 }} /><circle cx={cx + dx} cy={cy} r={4} /></g>)}
      {Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * TAU + 0.2, [x1, y1] = pol(cx, cy, 34, a), [x2, y2] = pol(cx, cy, 44, a); return line(`M ${x1} ${y1} L ${x2} ${y2}`, spark, 2.4, `s${k}`) })}
      {dm(bound ? "AWAKE" : "SUMMON", 236, 50, 3.6, 6)}{print(236, 132, "RUNES")}{digits(String(lit), 330, 112, 34, "end")}{print(338, 146, "OF 7", true)}
      {print(236, 178, "BOUND", bound)}{print(386, 178, "SLEEP", !bound, "end")}</>
  },
  potion: (t) => { const lvl = (t / 10) % 1, n = 9, f = DAILY(t, 6)
    const bottle = "M 88 26 V 40 Q 88 50 72 54 Q 46 60 46 82 V 152 Q 46 166 60 166 H 140 Q 154 166 154 152 V 82 Q 154 60 128 54 Q 112 50 112 40 V 26"
    return <>{line(bottle, true, 2.5)}{line("M 82 24 H 118", true, 2.5)}{box(88, 12, 24, 10, Math.floor(t) % 4 === 0, "cork", 2)}
      {Array.from({ length: n }, (_, i) => { const y = 154 - i * 10, half = i < 7 ? 46 : 46 - (i - 6) * 14; return box(100 - half + 4, y, half * 2 - 8, 6, i < Math.round(lvl * n), i, 1.5) })}
      {[[74, 128], [124, 112], [96, 96], [116, 78], [90, 62], [104, 44]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.5} className={(f + i) % 6 < 2 ? undefined : OFF} />)}
      {dm("ELIXIR", 200, 40, 3.4)}{digits(String(Math.round(lvl * 100)), 330, 92, 48, "end")}{print(340, 138, "%", true)}{print(200, 178, "BREWING", true)}{print(386, 178, "READY", lvl > 0.9, "end")}</> },
}

function runeSegsLocal(r: readonly string[]) {
  const on = (x: number, y: number) => r[y]?.[x] === "1", segs: number[][] = []
  for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) if (on(x, y)) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) if (on(x + dx, y + dy) && !(dx && dy && (on(x + dx, y) || on(x, y + dy)))) segs.push([x, y, x + dx, y + dy])
  return segs
}

/* ======================= lcd: a handheld gadget ======================= */
const L: Record<string, Draw> = {
  transport: (t) => { const f = DAILY(t, 3) % 2, pos = 768 + Math.floor(t)
    const reel = (cx: number) => <g><circle cx={cx} cy={98} r={18} style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.5 }} />{[0, 1].map((fr) => <Seg key={fr} on={fr === f}>{[0, 1, 2].map((k) => { const a = (k / 3) * TAU + fr * 1.05; return line(`M ${pol(cx, 98, 5, a).join(" ")} L ${pol(cx, 98, 15, a).join(" ")}`, true, 2.5, k) })}</Seg>)}</g>
    return <>{line("M 24 66 h 152 q 8 0 8 8 v 52 q 0 8 -8 8 h -152 q -8 0 -8 -8 v -52 q 0 -8 8 -8 z", true, 2.5)}{reel(66)}{reel(134)}{line("M 84 98 H 116", true, 2)}{line("M 56 134 l 10 -14 h 68 l 10 14", true, 2)}
      {digits(`${Math.floor(pos / 60)}:${String(pos % 60).padStart(2, "0")}`, 386, 52, 58, "end")}{print(386, 136, "MIN · SEC", false, "end")}
      {icon("record", 20, 20, 22, Math.floor(t * 2) % 2 === 0, "alert")}{icon("play", 52, 20, 22, true, "ok")}{icon("loop", 84, 20, 22, false)}{icon("battery", 356, 16, 26, true)}
      {print(20, 178, "VOICE 03", true)}{print(386, 178, "HQ", true, "end")}</> },
  browser: (t) => { const n = PATCHES.length, sel = Math.floor(t / 2.4) % n, cats: GlyphName[] = ["keys", "wave", "drum", "mic", "fx"]
    return <>{print(20, 30, "PATCH")}{digits(String(sel + 1).padStart(2, "0"), 20, 42, 72)}
      {print(150, 30, "BANK")}{digits("b", 150, 42, 34)}
      {cats.map((c, i) => icon(c, 210 + i * 36, 44, 28, i === sel % 5, i === sel % 5 ? "active" : undefined, c))}{cats.map((c, i) => print(224 + i * 36, 92, ["KEY", "SYN", "DRM", "VOX", "FX"][i], i === sel % 5, "middle", 11, `l${c}`))}
      {Array.from({ length: n }, (_, i) => box(150 + i * 29, 124, 24, 24, i === sel, i, 4))}{Array.from({ length: n }, (_, i) => print(162 + i * 29, 172, String(i + 1), i === sel, "middle", 11, `n${i}`))}</> },
  levels: (t) => { const f = t * 9, v = [level(0.62, f, 0), level(0.58, f, 1)], N = 14
    return <>{[0, 1].map((ch) => { const x = 60 + ch * 64, lit = Math.round(v[ch] * N); return <g key={ch}>{Array.from({ length: N }, (_, i) => box(x, 170 - i * 11.4, 48, 8, i < lit, i, 1.5))}{print(x + 24, 192, ch ? "R" : "L", true, "middle")}</g> })}
      {["0", "-6", "-12", "-24", "-48"].map((d, i) => print(50, 22 + i * 37.5, d, false, "end", 11, d))}
      {print(216, 40, "CLIP", Math.max(...v) > 0.88)}{icon("levels", 216, 60, 30, true, "ok")}{icon("stereo", 256, 60, 30, true, "mode")}{icon("headphones", 296, 60, 30, false)}
      {print(216, 140, "OUTPUT")}{digits(`-${Math.round((1 - Math.max(...v)) * 24)}`, 386, 112, 44, "end")}{print(386, 178, "DB", true, "end")}</> },
  sequencer: (t) => { const ph = DAILY(t, 4), step = ph % 16, track = Math.floor(ph / 16) % 4, [name, st] = DRUMS[track]
    return <>{Array.from({ length: 16 }, (_, i) => { const x = 20 + (i % 8) * 44, y = 62 + Math.floor(i / 8) * 58; return <g key={i}>{box(x + 4, y + 4, 32, 36, st[i], `b${i}`, 4)}{line(`M ${x} ${y + 6} q 0 -6 6 -6 h 28 q 6 0 6 6 v 32 q 0 6 -6 6 h -28 q -6 0 -6 -6 z`, i === step, 2, `f${i}`)}</g> })}
      {print(20, 34, name, true)}{icon("drum", 84, 14, 26, true, "active")}{icon("metronome", 270, 14, 26, step % 4 === 0, "attention")}{digits("124", 386, 16, 26, "end")}
      {print(200, 34, `TRACK ${track + 1}`, false)}</> },
  sampler: (t) => { const n = 28, hs = heights(n), f = t * 1.1, s = [0, 5, 2, 7, 1, 4, 6, 3][Math.floor(f) % 8], per = n / 8, x0 = 24, bw = 12.6
    const a = Math.floor(s * per), b = Math.floor((s + 1) * per)
    return <>{hs.map((h, i) => { const hh = 6 + h * 70; return box(x0 + i * bw, 104 - hh / 2, bw - 3.5, hh, i >= a && i < b, i, 1) })}
      {line(`M ${x0 + a * bw - 4} 52 v -8 h 8 M ${x0 + a * bw - 4} 156 v 8 h 8`, true, 2.5)}{line(`M ${x0 + b * bw - 0.5} 52 v -8 h -8 M ${x0 + b * bw - 0.5} 156 v 8 h -8`, true, 2.5)}
      {print(24, 30, "SLICE")}{digits(String(s + 1), 84, 14, 24)}{icon("loop", 352, 10, 26, true, "active")}
      {print(24, 190, "BREAK 03", true)}{print(386, 190, "1.92 S", false, "end")}</> },
  tuner: (t) => { const p = pluck(t), n = 11, at = Math.round(((Math.max(-50, Math.min(50, p.v)) + 50) / 100) * (n - 1))
    return <>{Array.from({ length: n }, (_, i) => { const a0 = -Math.PI / 2 - 0.8 + (i / n) * 1.6 + 0.02, a1 = -Math.PI / 2 - 0.8 + ((i + 1) / n) * 1.6 - 0.02; return sector(200, 200, 120, 150, a0, a1, i === at || (i === 5 && p.ok), i) })}
      {digits(p.note.slice(0, 1), 200, 110, 70, "middle")}{digits(p.note.slice(1), 248, 150, 30)}
      <path d="M 70 140 l -14 -10 v 20 z" className={p.sig && p.g < -2 ? undefined : OFF} /><path d="M 330 140 l 14 -10 v 20 z" className={p.sig && p.g > 2 ? undefined : OFF} />
      {print(20, 30, "TUNER")}{print(386, 30, "440", true, "end")}{icon("mic", 20, 160, 26, p.sig, "active")}{print(386, 190, p.ok ? "IN TUNE" : "CENTS", p.ok, "end")}</> },
  solar: (t) => { const p = (t / 24) % 1, cx = 110, cy = 100, r = 72, N = 10, b = Array.from({ length: N + 1 }, (_, k) => r * Math.cos((Math.PI * k) / N)), term = r * Math.cos(TAU * p), lit = (i: number) => { const c = (b[i] + b[i + 1]) / 2; return p < 0.5 ? c > term : c < -term }
    /* each segment is the crescent between two terminator lines, as a watch's moon window prints them */
    const crescent = (i: number) => `M ${cx} ${cy - r} A ${Math.abs(b[i]) || 0.01} ${r} 0 0 ${b[i] > 0 ? 1 : 0} ${cx} ${cy + r} A ${Math.abs(b[i + 1]) || 0.01} ${r} 0 0 ${b[i + 1] > 0 ? 0 : 1} ${cx} ${cy - r} Z`, names = ["NEW", "WAX", "FIRST", "GIBB", "FULL", "GIBB", "LAST", "WANE"], idx = Math.round(p * 8) % 8
    return <>      {Array.from({ length: N }, (_, i) => <path key={i} d={crescent(i)} className={lit(i) ? undefined : OFF} style={{ stroke: "#000", strokeWidth: 1.6 }} />)}
      <circle cx={cx} cy={cy} r={r + 6} style={{ fill: "none", stroke: "currentColor", strokeWidth: 2 }} />
      {names.map((nm, i) => print(220 + (i % 4) * 44, 40 + Math.floor(i / 4) * 24, nm, i === idx, "start", 11, i))}
      {print(220, 120, "DAY")}{digits(String(Math.round(p * 29.5)).padStart(2, "0"), 386, 100, 52, "end")}{print(220, 178, "FULL IN")}{digits(String(Math.round((((0.5 - p) % 1) + 1) % 1 * 29.5)).padStart(2, "0"), 330, 160, 22, "end")}{print(338, 178, "DAYS")}</> },
  scope: (t) => { const cols = 60, rows = 26, x0 = 22, y0 = 16, c = 6, ph = t * 0.5, lit = new Set<string>()
    for (let i = 0; i < 260; i++) { const s = (i / 260) * TAU, x = Math.round((cols - 1) / 2 + ((cols - 1) / 2) * Math.sin(3 * s + ph)), y = Math.round((rows - 1) / 2 + ((rows - 1) / 2) * Math.sin(2 * s)); lit.add(`${x},${y}`) }
    return <>{Array.from({ length: cols * rows }, (_, k) => { const x = k % cols, y = Math.floor(k / cols); return <rect key={k} x={x0 + x * c} y={y0 + y * c} width={c * 0.72} height={c * 0.72} rx={0.8} className={lit.has(`${x},${y}`) ? undefined : OFF} /> })}
      {print(x0, 192, "X 3 : Y 2", true)}{print(376, 192, "XY", false, "end")}</> },
  radar: (t) => {
    /* A note finder: a fish finder whose depth scale is pitch. Fish light only in their printed slots, newest on the
       right; a chord is a small school. The bottom follows the bass line, in its own band, with its grayline. */
    const f = DAILY(t, 2.2), COLS = 8, ROWS = 5, x0 = 22, cw = 40, y0 = 48, rh = 20, notes = ["C5", "A4", "F4", "D4", "A3"]
    const MEL: number[][] = [[1], [], [2], [], [0], [], [2], [3], [1], [], [2], [], [3], [], [4], [], [1], [], [2, 3], [], [0], [], [3], [], [2], [], [1], [], [4], [3], [], []]
    const BASS = [3, 3, 2, 2, 4, 4, 2, 2, 3, 3, 1, 1, 2, 2, 4, 4]
    const at = (c: number) => MEL[(((f - (COLS - 1 - c)) % MEL.length) + MEL.length) % MEL.length]
    const fish = (x: number, y: number) => `M ${x} ${y} q 8 -6 16 0 q -8 6 -16 0 z M ${x + 16} ${y} l 6 -4.5 v 9 z`
    const newest = at(COLS - 1), BW = 10, nb = Math.floor((COLS * cw) / BW)
    return <>{Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => <path key={`${r}-${c}`} d={fish(x0 + c * cw + 8, y0 + r * rh + rh / 2)} className={at(c).includes(r) ? undefined : OFF} />))}
      {notes.map((n, r) => print(354, y0 + r * rh + rh / 2 + 4, n, newest.includes(r), "start", 11, n))}{line(`M 346 ${y0} V ${y0 + ROWS * rh}`, true, 1.5)}{notes.map((_, r) => line(`M 346 ${y0 + r * rh + rh / 2} h -4`, true, 1.5, `t${r}`))}
      {Array.from({ length: nb }, (_, b) => { const h = BASS[(((f * 2 - (nb - 1 - b)) % BASS.length) * 1 + BASS.length * 4) % BASS.length]; return <g key={b}>{Array.from({ length: 4 }, (_, r) => box(x0 + b * BW, 184 - r * 8, BW - 2, 6, r < h, r, 0.5))}{box(x0 + b * BW, 184 - (h - 1) * 8 - 4, BW - 2, 2, true, "g", 0)}</g> })}
      {[0, 1, 2].map((k) => line(`M ${x0 + (COLS - 1) * cw + 16 - 4 - k * 4} ${y0 - 2 - k * 3} q ${4 + k * 4} ${-5 - k * 2} ${8 + k * 8} 0`, f % 3 === k, 1.6, `p${k}`))}
      {print(22, 30, "NOTE")}{digits(newest.length ? notes[newest[0]] : "--", 80, 12, 24)}{print(150, 30, "BPM")}{digits("124", 192, 12, 24)}
      {print(258, 30, "GAIN")}{[0, 1, 2, 3].map((k) => box(300 + k * 7, 26 - k * 4, 5, 6 + k * 4, k < 3, `g${k}`, 1))}{icon("battery", 360, 12, 24, true)}</>
  },
  terrain: (t) => {
    /* Summit: a climber takes one step a beat up a printed switchback, plants a flag at the top, then skis the far
       face in quick steps and starts again. Every figure is printed at every spot, faint until it lights. */
    const climb = [[84, 168], [104, 160], [90, 148], [112, 138], [100, 124], [124, 114], [112, 100], [138, 90], [126, 76], [150, 66], [142, 52], [166, 42]] as const
    const ski = [[200, 50], [222, 74], [212, 98], [240, 120], [228, 144], [262, 166]] as const
    const beat = 0.5, up = climb.length * beat, top = 1.6, down = ski.length * 0.16, T = up + top + down, tc = t % T
    const ci = tc < up ? Math.floor(tc / beat) : -1, atTop = tc >= up && tc < up + top, si = tc >= up + top ? Math.floor((tc - up - top) / 0.16) : -1
    const climber = (x: number, y: number, on: boolean, flip: boolean, k: K) => <Seg key={k} on={on}><circle cx={x} cy={y - 12} r={2.6} />{line(`M ${x} ${y - 9} L ${x + (flip ? -1 : 1)} ${y - 3} M ${x + (flip ? -1 : 1)} ${y - 3} l -3 4 M ${x + (flip ? -1 : 1)} ${y - 3} l 3 4 M ${x} ${y - 7} l ${flip ? -5 : 5} -2 M ${x} ${y - 7} l ${flip ? 4 : -4} 2`, true, 1.8)}</Seg>
    const skier = (x: number, y: number, on: boolean, k: K) => <Seg key={k} on={on}><circle cx={x} cy={y - 10} r={2.6} />{line(`M ${x} ${y - 7} l 3 4 l -3 3 M ${x - 8} ${y} l 16 3`, true, 1.8)}</Seg>
    const alt = Math.round(900 + (ci >= 0 ? ci : atTop ? climb.length : Math.max(0, ski.length - 1 - si) * 2) * 52)
    return <>{line("M 40 184 L 112 112 L 128 120 L 176 34 L 196 48 L 214 40 L 290 184", true, 2.5)}{line("M 162 58 L 176 34 L 188 54 L 196 48 L 206 60", true, 2)}
      {line("M 52 184 h 24 l -12 -14 z", true, 2)}
      {climb.map(([x, y], i) => climber(x, y, i === ci, i % 2 === 1, i))}{ski.map(([x, y], i) => skier(x, y, i === si, `s${i}`))}
      {[0, 1].map((fr) => <Seg key={fr} on={atTop && Math.floor(t * 4) % 2 === fr}>{line(`M 180 30 V 12 ${fr ? "q 7 -4 14 0 q -7 4 -14 6" : "q 7 2 14 -1 q -7 6 -14 6"}`, true, 2)}</Seg>)}
      {[0, 1, 2].map((k) => line(`M ${250 + k * 26} ${30 + (k % 2) * 6} q 8 -10 16 0 q 6 0 6 6 h -26 q 0 -6 4 -6`, Math.floor(t / 1.5) % 3 === k, 1.8, `c${k}`))}
      {print(300, 90, "ALT")}{digits(String(alt), 386, 98, 34, "end")}{print(386, 150, "M", true, "end")}
      {print(300, 178, atTop ? "SUMMIT" : si >= 0 ? "DESCENT" : "CLIMB", true)}{icon("metronome", 356, 160, 24, ci >= 0 && (tc % beat) < 0.15, "attention")}</>
  },
  spell: (t) => {
    /* Rune slots: casting as a slot machine. Each reel is a rune segment display, printed with every stroke any rune
       uses and lighting the strokes of the rune it shows, as seven segments do for digits. Pull, spin, stop left to
       right; three alike cast the spell, anything else fizzles. */
    const T = 4.8, n = Math.floor(t / T), tc = t % T, win = n % 2 === 0, base = (n * 3) % 7
    const final = win ? [base, base, base] : [base, (base + 2) % 7, (base + 5) % 7], stops = [1.3, 1.75, 2.2]
    const shown = (r: number) => (tc < 0.3 ? final[r] : tc < stops[r] ? Math.floor(tc * 14 + r * 3) % 7 : final[r]), done = tc >= stops[2], lever = tc < 0.35
    const strokes = new Map<string, number[]>(); RUNES.forEach((rn, idx) => runeSegsLocal(rn).forEach((g) => { const k = g.join(","); strokes.set(k, [...(strokes.get(k) ?? []), idx]) }))
    const reel = (x: number, r: number) => { const s0 = 20, y = 52, cur = shown(r); return <g key={r}>{line(`M ${x - 12} ${y - 16} h ${2 * s0 + 24} v ${4 * s0 + 32} h ${-(2 * s0 + 24)} z`, true, 2)}
      {[...strokes.entries()].map(([k, ids]) => { const [a, b, c, d] = k.split(",").map(Number); return line(`M ${x + a * s0} ${y + b * s0} L ${x + c * s0} ${y + d * s0}`, ids.includes(cur), 4.5, k) })}</g> }
    return <>{[0, 1, 2].map((r) => reel(30 + r * 80, r))}
      {line("M 278 56 V 120", true, 2.5)}<Seg on={!lever}>{line("M 278 56 l 14 -26", true, 3)}<circle cx={293} cy={28} r={6} /></Seg><Seg on={lever}>{line("M 278 56 l 18 18", true, 3)}<circle cx={298} cy={76} r={6} /></Seg>
      {print(320, 40, "MANA")}{Array.from({ length: 6 }, (_, k) => box(320 + k * 11, 48, 8, 14, k < 6 - (n % 6), k, 2))}
      <Seg on={done && win}>{[[20, 30], [262, 30], [20, 150], [262, 152], [140, 18]].map(([x, y], k) => <path key={k} d={`M ${x} ${y - 7} L ${x + 2} ${y - 2} L ${x + 7} ${y} L ${x + 2} ${y + 2} L ${x} ${y + 7} L ${x - 2} ${y + 2} L ${x - 7} ${y} L ${x - 2} ${y - 2} Z`} />)}</Seg>
      <Seg on={done && !win}>{[0, 1, 2].map((k) => <circle key={k} cx={330 + k * 14} cy={124 - k * 8} r={6 + k * 2} style={{ fill: "none", stroke: "currentColor", strokeWidth: 2 }} />)}</Seg>
      {print(320, 160, "CAST!", done && win, "start", 15)}{print(320, 184, "FIZZLE", done && !win, "start", 15)}</>
  },
  potion: (t) => { const f = DAILY(t, 4), lvl = Math.floor(t / 3) % 5, ings = ["STAR", "LEAF", "EYE", "MOON"]
    return <>{line("M 50 96 H 190 M 56 96 Q 56 170 120 170 Q 184 170 184 96 M 70 170 l -10 16 M 170 170 l 10 16", true, 2.5)}
      {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={76 + i * 22} cy={84 - (i % 2) * 10} r={6} className={(f + i) % 4 < 2 ? undefined : OFF} />)}
      {Array.from({ length: 3 }, (_, i) => <circle key={`b${i}`} cx={92 + i * 28} cy={50 - i * 6} r={4} className={(f + i) % 4 === 0 ? undefined : OFF} />)}
      {[96, 120, 144].map((x, i) => <path key={x} d={`M ${x} 194 q -8 -10 0 -20 q 8 10 0 20 z`} className={(f + i) % 2 ? undefined : OFF} />)}
      {ings.map((nm, i) => print(230, 52 + i * 26, nm, i < lvl, "start", 13, nm))}{ings.map((_, i) => box(298, 42 + i * 26, 12, 12, i < lvl, `c${i}`, 3))}
      {print(386, 52, "BREW", false, "end")}{digits(String(lvl * 25), 386, 112, 48, "end")}{print(386, 178, "%", true, "end")}</> },
}

/** The drawings, for the lab. */
export const SEGMENT_DRAWN: Record<string, { vfd: Draw; lcd: Draw }> = Object.fromEntries(Object.keys(V).map((k) => [k, { vfd: V[k], lcd: L[k] }]))
/** Each drawing's working name, for the lab. */
export const NAMES: Record<string, [string, string]> = {
  transport: ["Cassette deck", "Dictaphone"], browser: ["Preset and name", "Patch and slots"], levels: ["Peak meters", "Ladder meters"], sequencer: ["Four-track cells", "Step pads"],
  sampler: ["Waveform bars", "Slice brackets"], tuner: ["Dot-matrix note", "Wedge arc"], solar: ["Orbit rings", "Moon window"], scope: ["Spectrum", "Dot-matrix XY"],
  radar: ["Sweep sectors", "Note finder"], terrain: ["Seismograph", "Summit"], spell: ["Summoning", "Rune slots"], potion: ["Bottle and level", "Cauldron"],
}


/** Summoning at any size: on a short screen the eye beside a row of the seven runes; on a tall one the circle. Runes
    keep one dot size. */
function summoning(t: number, w: number, h: number) {
  const T = 8.5, tc = t % T, n = 7, lit = Math.min(n, Math.floor(tc / 0.5)), bound = tc >= 3.5 && tc < 7.4, order = Array.from({ length: n }, (_, k) => (k * 3) % n)
  const eyeState = tc < 3.5 || tc >= 7.4 ? "shut" : tc < 3.8 || (tc >= 6.3 && tc < 6.45) || tc >= 7.1 ? "half" : "open", look = tc >= 4.6 && tc < 5.3 ? -1 : tc >= 5.3 && tc < 6.0 ? 1 : 0
  const runeAt = (i: number, x: number, y: number, on: boolean) => <Seg key={`r${i}`} on={on}>{RUNES[i].flatMap((row, ry) => [...row].map((c, rx) => c === "1" ? <rect key={`${ry}${rx}`} x={x + rx * 4.5} y={y + ry * 4.5} width={3.6} height={3.6} rx={0.8} /> : null))}</Seg>
  const eye = (cx: number, cy: number, s: number) => <g>
    <Seg on={eyeState === "shut"}>{line(`M ${cx - 22 * s} ${cy} q ${22 * s} ${10 * s} ${44 * s} 0`, true, 2.8)}{line(`M ${cx - 12 * s} ${cy + 6 * s} l ${-3 * s} ${6 * s} M ${cx} ${cy + 8 * s} v ${7 * s} M ${cx + 12 * s} ${cy + 6 * s} l ${3 * s} ${6 * s}`, true, 2)}</Seg>
    <Seg on={eyeState === "half"}>{line(`M ${cx - 22 * s} ${cy} q ${22 * s} ${-8 * s} ${44 * s} 0 q ${-22 * s} ${10 * s} ${-44 * s} 0`, true, 2.8)}</Seg>
    <Seg on={eyeState === "open"}>{line(`M ${cx - 26 * s} ${cy} q ${26 * s} ${-26 * s} ${52 * s} 0 q ${-26 * s} ${26 * s} ${-52 * s} 0`, true, 2.8)}</Seg>
    {[-1, 0, 1].map((d) => <g key={d} className={eyeState === "open" && look === d ? undefined : OFF}><circle cx={cx + d * 9 * s} cy={cy} r={9 * s} style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.4 }} /><circle cx={cx + d * 9 * s} cy={cy} r={4 * s} /></g>)}</g>
  if (w / h >= 1.4) {
    /* short: the eye at the left, the runes in a row */
    const es = Math.min(1, h / 64, w / 260), ew = 58 * es, pitch = Math.max(16, Math.min(26, (w - ew - 16) / 7)), rx0 = ew + 14 + (w - ew - 14 - pitch * 7) / 2, ry = (h - 22) / 2
    return <g>{eye(ew / 2, h / 2, es)}{Array.from({ length: n }, (_, i) => runeAt(order[i], rx0 + i * pitch + (pitch - 13.5) / 2, ry, i < lit || bound))}</g>
  }
  /* tall: the circle with the eye inside */
  const R = Math.min(w, h) / 2 - 14, cx = w / 2, cy = Math.min(h / 2, R + 14), pts = Array.from({ length: n }, (_, i) => pol(cx, cy, R, -Math.PI / 2 + (i / n) * TAU))
  return <g><circle cx={cx} cy={cy} r={R} style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.6 }} className={bound ? undefined : OFF} />
    {order.map((a, k) => { const b = order[(k + 1) % n]; return line(`M ${pts[a].join(" ")} L ${pts[b].join(" ")}`, k < lit - 1 || bound, 2.2, k) })}
    {pts.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={14} style={{ fill: "#000" }} />{runeAt(i, x - 6.75, y - 11.25, order.indexOf(i) < lit || bound)}</g>)}
    <circle cx={cx} cy={cy} r={R * 0.36} style={{ fill: "#000" }} />{eye(cx, cy, Math.min(1, R / 82))}</g>
}


/** Seismograph: a pen trace scrolling across a dot matrix at a fixed pitch; each kick drum is a quake that spikes it,
    lights TREMOR and reads out its magnitude. */
function seismograph(t: number, w: number, h: number) {
  const c = 4.5, short = h < 120, tw = short && w > 260 ? w * 0.66 : w, foot = short ? 0 : 30, th = h - foot, cols = Math.floor(tw / c), rows = Math.floor(th / c)
  const beat = 2.2, mags = [3.1, 4.6, 2.4, 5.2], q = (tt: number) => { const k = Math.floor(tt / beat), u = tt - k * beat, m = mags[((k % 4) + 4) % 4]; return Math.sin(tt * 23) * 0.06 + Math.sin(tt * 7.3) * 0.05 + (u < 1.4 ? (m / 6) * Math.exp(-u * 3.2) * Math.sin(u * 38) : 0) }
  const dt = 0.035, row = (i: number) => Math.round((rows - 1) / 2 - q(t - (cols - 1 - i) * dt) * (rows - 1) * 0.5)
  const lit = new Set<string>()
  for (let i = 0; i < cols; i++) { const a = row(i), b = i ? row(i - 1) : a; for (let r = Math.min(a, b); r <= Math.max(a, b); r++) lit.add(`${i},${Math.max(0, Math.min(rows - 1, r))}`) }
  const k = Math.floor(t / beat), u = t - k * beat, tremor = u < 1.2, mag = mags[k % 4]
  return <g>{Array.from({ length: cols * rows }, (_, n) => { const x = n % cols, y = Math.floor(n / cols); return <rect key={n} x={x * c} y={y * c} width={c * 0.72} height={c * 0.72} rx={0.7} className={lit.has(`${x},${y}`) ? undefined : OFF} /> })}
    <path d={`M ${cols * c + 2} ${row(cols - 1) * c + c * 0.36} l 8 -5 v 10 z`} />
    {short ? (w > 260 && <>{print(w - 4, 16, "TREMOR", tremor, "end", 13)}{print(tw + 22, 44, "MAG", false, "start", 12)}{digits(mag.toFixed(1), w - 4, 50, Math.min(h - 56, 30), "end")}</>)
      : <>{line(`M 0 ${th + 4} H ${w}`, true, 1.5)}{print(0, h - 6, "TREMOR", tremor)}{print(w - 64, h - 6, "MAG", false, "end")}{digits(mag.toFixed(1), w, h - 22, 18, "end")}</>}</g>
}

/* ======================= fitting to the glass ======================= */
type Readout = { label: string; value?: string; kind: "digits" | "dm" | "word"; on?: boolean }
/** A crop of the wide drawing for a small screen, or, for a dot matrix, a drawing made at that size: a matrix keeps
    its dot pitch, so a smaller screen has fewer dots, never smaller ones. */
type Fit = { crop: [number, number, number, number]; read: (t: number) => Readout[]; native?: (t: number, w: number, h: number) => React.ReactNode; caption?: [string, string]; hero?: (t: number, w: number, h: number) => React.ReactNode }
/** An XY trace on a dot matrix of 6-unit pitch filling w by h. */
function xyMatrix(t: number, w: number, h: number) {
  const c = 6, cols = Math.floor(w / c), rows = Math.floor(h / c), x0 = (w - cols * c) / 2, y0 = (h - rows * c) / 2, lit = new Set<string>(), ph = t * 0.5, n = (cols + rows) * 5
  for (let i = 0; i < n; i++) { const s = (i / n) * TAU, x = Math.round((cols - 1) / 2 + ((cols - 1) / 2) * Math.sin(3 * s + ph)), y = Math.round((rows - 1) / 2 + ((rows - 1) / 2) * Math.sin(2 * s)); lit.add(`${x},${y}`) }
  return <g>{Array.from({ length: cols * rows }, (_, k) => { const x = k % cols, y = Math.floor(k / cols); return <rect key={k} x={x0 + x * c} y={y0 + y * c} width={c * 0.72} height={c * 0.72} rx={0.8} className={lit.has(`${x},${y}`) ? undefined : OFF} /> })}</g>
}
/* Heroes for small screens built from cells: each cell keeps its size, and a smaller screen shows fewer of them. */
const fitN = (room: number, pitch: number, max = Infinity, min = 1) => Math.max(min, Math.min(max, Math.floor(room / pitch)))
function vfdLevels(t: number, w: number, h: number) {
  const f = t * 9, pitch = 13.4, n = fitN(w - 20, pitch), rh = Math.min(26, (h - 8) / 2), lit = [level(0.62, f, 0), level(0.58, f, 1)]
  return <g>{[0, 1].map((ch) => { const y = (h - 2 * rh - 8) / 2 + ch * (rh + 8), l = Math.round(lit[ch] * n); return <g key={ch}>{print(0, y + rh * 0.72, ch ? "R" : "L", true, "start", 12)}{Array.from({ length: n }, (_, i) => box(20 + i * pitch, y, pitch - 2.4, rh, i < l, i))}</g> })}</g>
}
function vfdSteps(t: number, w: number, h: number) {
  const step = Math.floor(t * 4) % 16, pitch = 18.5, cols = fitN(w, pitch, 16), rows = fitN(h + 4, 26, 4), page = Math.floor(step / cols) * cols
  return <g>{DRUMS.slice(0, rows).map(([, st], r) => <g key={r}>{Array.from({ length: cols }, (_, c) => { const i = page + c; return i < 16 ? box(c * pitch, r * 26 + (h - rows * 26 + 4) / 2, pitch - 4, 22, st[i] || i === step, c) : null })}</g>)}</g>
}
function bars(w: number, h: number, pitch: number, lit: (i: number, n: number) => boolean) {
  const n = fitN(w, pitch, Infinity, 8), hs = heights(n)
  return <g>{hs.map((v, i) => { const hh = 6 + v * (h - 8); return box(i * pitch, (h - hh) / 2, pitch - pitch * 0.3, hh, lit(i, n), i, 1.5) })}</g>
}
const sliceLit = (t: number) => (i: number, n: number) => Math.floor((i / n) * 8) === sliceAt(t) - 1
function vfdTune(t: number, w: number, h: number) {
  const p = pluck(t), pitch = 10.6, n0 = fitN(w - 30, pitch, 25, 9), n = n0 % 2 ? n0 : n0 - 1, mid = (n - 1) / 2, at = Math.round(((Math.max(-54, Math.min(54, p.v)) + 50) / 100) * (n - 1)), x0 = (w - n * pitch) / 2, cy = h / 2
  return <g><path d={`M ${x0 - 14} ${cy - 9} l 10 9 l -10 9 z`} className={p.sig && p.g < -2 ? undefined : OFF} /><path d={`M ${x0 + n * pitch + 12} ${cy - 9} l -10 9 l 10 9 z`} className={p.sig && p.g > 2 ? undefined : OFF} />
    {Array.from({ length: n }, (_, i) => { const big = i === mid, hh = Math.min(h - 4, big ? 56 : i % 4 === mid % 4 ? 44 : 36); return box(x0 + i * pitch, cy - hh / 2, pitch - 2.2, hh, i === at || (big && p.ok), i) })}</g>
}
function lcdLadders(t: number, w: number, h: number) {
  const f = t * 9, v = [level(0.62, f, 0), level(0.58, f, 1)], pitch = 11.4, n = fitN(h - 16, pitch), bw = Math.min(48, (w - 12) / 2)
  return <g>{[0, 1].map((ch) => { const x = (w - 2 * bw - 12) / 2 + ch * (bw + 12), l = Math.round(v[ch] * n); return <g key={ch}>{Array.from({ length: n }, (_, i) => box(x, h - 18 - i * pitch - 8, bw, 8, i < l, i, 1.5))}{print(x + bw / 2, h - 2, ch ? "R" : "L", true, "middle", 12)}</g> })}</g>
}
function lcdPads(t: number, w: number, h: number) {
  const ph = Math.floor(t * 4), step = ph % 16, [, st] = DRUMS[Math.floor(ph / 16) % 4], pitch = 44, cols = fitN(w, pitch, 8), rows = fitN(h + 14, 58, 2), per = cols * rows, page = Math.floor(step / per) * per
  return <g>{Array.from({ length: per }, (_, k) => { const i = page + k, x = (k % cols) * pitch, y = Math.floor(k / cols) * 58 + (h - rows * 58 + 14) / 2; if (i >= 16) return null
    return <g key={k}>{box(x + 4, y + 4, 32, 36, st[i], `b${k}`, 4)}{line(`M ${x} ${y + 6} q 0 -6 6 -6 h 28 q 6 0 6 6 v 32 q 0 6 -6 6 h -28 q -6 0 -6 -6 z`, i === step, 2, `f${k}`)}</g> })}</g>
}
const MEL: number[][] = [[1], [], [2], [], [0], [], [2], [3], [1], [], [2], [], [3], [], [4], [], [1], [], [2, 3], [], [0], [], [3], [], [2], [], [1], [], [4], [3], [], []]
const BASS = [3, 3, 2, 2, 4, 4, 2, 2, 3, 3, 1, 1, 2, 2, 4, 4]
function noteFinder(t: number, w: number, h: number) {
  const f = Math.floor(t * 2.2), cw = 40, cols = fitN(w, cw, 8, 2), bed = 30, rows = fitN(h - bed - 4, 20, 5, 2), x0 = w - cols * cw
  const at = (c: number) => MEL[(((f - (cols - 1 - c)) % MEL.length) + MEL.length) % MEL.length], fish = (x: number, y: number) => `M ${x} ${y} q 8 -6 16 0 q -8 6 -16 0 z M ${x + 16} ${y} l 6 -4.5 v 9 z`
  const bw = 10, nb = fitN(w, bw)
  return <g>{Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => <path key={`${r}-${c}`} d={fish(x0 + c * cw + 8, r * 20 + 10)} className={at(c).includes(r) ? undefined : OFF} />))}
    {Array.from({ length: nb }, (_, b) => { const hh = BASS[(((f * 2 - (nb - 1 - b)) % 16) + 64) % 16]; return <g key={`b${b}`}>{Array.from({ length: 4 }, (_, r) => box(b * bw, h - 6 - r * 8, bw - 2, 6, r < hh, r, 0.5))}</g> })}</g>
}
/** A spectrum analyser of fixed cell size filling w by h: as many bands and rows as fit. */
function spectrum(t: number, w: number, h: number) {
  const bw = 20.5, rh = 12.4, bands = Math.max(4, Math.floor(w / bw)), rows = Math.max(3, Math.floor(h / rh)), x0 = (w - bands * bw) / 2, f = t * 9
  return <g>{Array.from({ length: bands }, (_, b) => { const q = (b / bands) * 16, v = level(0.75 - q * 0.025, f, b) * (1 - Math.abs(q - 5) * 0.03), lit = Math.round(v * rows), pk = Math.min(rows - 1, Math.round(Math.max(...[0, 1, 2, 3].map((k) => level(0.75 - q * 0.025, f - k, b))) * rows) - 1)
    return <g key={b}>{Array.from({ length: rows }, (_, r) => box(x0 + b * bw, h - 9 - r * rh, bw - 4, 9, r < lit || r === pk, r, 1.5))}</g> })}</g>
}
const pad = (n: number, w: number) => String(n).padStart(w, "0")
const SLICES = [0, 5, 2, 7, 1, 4, 6, 3]
const sliceAt = (t: number) => SLICES[Math.floor(t * 1.1) % 8] + 1
const patchAt = (t: number) => (Math.floor(t / 2.4) % PATCHES.length) + 1
function summitAlt(t: number) {
  const up = 6, top = 1.6, T = up + top + 0.96, tc = t % T, ci = tc < up ? Math.floor(tc / 0.5) : -1, atTop = tc >= up && tc < up + top, si = tc >= up + top ? Math.floor((tc - up - top) / 0.16) : -1
  return 900 + (ci >= 0 ? ci : atTop ? 12 : Math.max(0, 5 - si) * 2) * 52
}
const FIT: Record<"vfd" | "lcd", Record<Scene, Fit>> = {
  vfd: {
    transport: { crop: [26, 54, 168, 90], read: (t) => [{ label: "COUNTER", value: pad(Math.floor(134 + t) % 10000, 4), kind: "digits" }, { label: "PLAY", kind: "word", on: true }] },
    browser: { crop: [104, 38, 272, 76], read: (t) => [{ label: "PRESET", value: pad(patchAt(t), 2), kind: "digits" }, { label: "BANK B", kind: "word", on: true }] },
    levels: { crop: [14, 34, 372, 120], read: () => [] , hero: vfdLevels },
    sequencer: { crop: [86, 46, 300, 130], read: (t) => [{ label: "STEP", value: pad((Math.floor(t * 4) % 16) + 1, 2), kind: "digits" }, { label: "124 BPM", kind: "word", on: true }] , hero: vfdSteps },
    sampler: { crop: [16, 40, 370, 140], read: (t) => [{ label: "SLICE", value: String(sliceAt(t)), kind: "digits" }] , hero: (t, w, h) => bars(w, h, 7.6, sliceLit(t)) },
    tuner: { crop: [100, 66, 300, 70], read: (t) => { const p = pluck(t); return [{ label: "NOTE", value: p.note, kind: "dm" }, { label: "TUNE", kind: "word", on: p.ok }] } , hero: vfdTune },
    solar: { crop: [30, 12, 176, 176], read: (t) => [{ label: "DAY", value: pad(Math.floor(t * 4) % 1000, 3), kind: "digits" }] },
    scope: { crop: [20, 40, 330, 136], read: () => [], native: spectrum, caption: ["SPECTRUM", "DB"] },
    radar: { crop: [24, 14, 172, 172], read: (t) => { const sw = Math.floor(((t * 0.35) % 1) * 16); return [{ label: "TARGETS", value: pad([2, 6, 9, 12, 14].filter((s) => (sw - s + 16) % 16 < 4).length, 2), kind: "digits" }] } },
    terrain: { crop: [0, 0, 400, 200], read: () => [], native: seismograph },
    spell: { crop: [24, 10, 178, 180], read: (t) => { const tc = t % 8.5; return [{ label: "RUNES", value: String(Math.min(7, Math.floor(tc / 0.5))), kind: "digits" }, { label: "AWAKE", kind: "word", on: tc >= 3.5 && tc < 7.4 }] } , hero: summoning },
    potion: { crop: [30, 8, 140, 180], read: (t) => [{ label: "BREW", value: String(Math.round(((t / 10) % 1) * 100)), kind: "digits" }] },
  },
  lcd: {
    transport: { crop: [14, 62, 174, 78], read: (t) => { const p = 768 + Math.floor(t); return [{ label: "MIN · SEC", value: `${Math.floor(p / 60)}:${pad(p % 60, 2)}`, kind: "digits" }] } },
    browser: { crop: [146, 40, 240, 140], read: (t) => [{ label: "PATCH", value: pad(patchAt(t), 2), kind: "digits" }] },
    levels: { crop: [20, 10, 170, 186], read: (t) => { const v = Math.max(level(0.62, t * 9, 0), level(0.58, t * 9, 1)); return [{ label: "OUTPUT", value: `-${Math.round((1 - v) * 24)}`, kind: "digits" }] } , hero: lcdLadders },
    sequencer: { crop: [16, 54, 358, 120], read: () => [{ label: "BPM", value: "124", kind: "digits" }] , hero: lcdPads },
    sampler: { crop: [18, 38, 366, 132], read: (t) => [{ label: "SLICE", value: String(sliceAt(t)), kind: "digits" }] , hero: (t, w, h) => bars(w, h, 12.6, sliceLit(t)) },
    tuner: { crop: [50, 40, 300, 160], read: () => [] },
    solar: { crop: [30, 20, 160, 160], read: (t) => { const p = (t / 24) % 1; return [{ label: "DAY", value: pad(Math.round(p * 29.5), 2), kind: "digits" }] } },
    scope: { crop: [20, 14, 362, 166], read: () => [], native: xyMatrix, caption: ["X 3 : Y 2", "XY"] },
    radar: { crop: [16, 40, 370, 152], read: () => [{ label: "BPM", value: "124", kind: "digits" }] , hero: noteFinder },
    terrain: { crop: [36, 6, 260, 184], read: (t) => [{ label: "ALT", value: String(summitAlt(t)), kind: "digits" }] },
    spell: { crop: [14, 18, 304, 150], read: (t) => { const tc = t % 4.8, win = Math.floor(t / 4.8) % 2 === 0, done = tc >= 2.2; return [{ label: "CAST!", kind: "word", on: done && win }, { label: "FIZZLE", kind: "word", on: done && !win }] } },
    potion: { crop: [40, 34, 160, 164], read: (t) => [{ label: "BREW", value: String((Math.floor(t / 3) % 5) * 25), kind: "digits" }] },
  },
}
/** The moment each scene holds for reduced motion. */
const STILL: Record<Scene, number> = { transport: 3, browser: 1, levels: 2, sequencer: 1.3, sampler: 9.45, tuner: 2.2, solar: 6, scope: 2, radar: 8.6, terrain: 2.7, spell: 4.4, potion: 4 }

/** The drawing, or a crop of it, at the largest size that fits a box: placed exactly, so nothing outside the crop shows. */
function fitted(draw: React.ReactNode, vb: [number, number, number, number], x: number, y: number, w: number, h: number, align: "start" | "middle" = "middle") {
  const sc = Math.min(w / vb[2], h / vb[3]), fw = vb[2] * sc, fh = vb[3] * sc
  return { node: <svg x={align === "start" ? x : x + (w - fw) / 2} y={y + (h - fh) / 2} width={fw} height={fh} viewBox={vb.join(" ")} overflow="hidden">{draw}</svg>, w: fw }
}
/** A readout fitted to its box: its label printed, its value in digits or the dot matrix, or a lit word. */
function readout(r: Readout, x: number, y: number, w: number, h: number, a: "start" | "end", k: React.Key) {
  if (r.kind === "word") return <g key={k}>{print(a === "end" ? x + w : x, y + Math.min(h, 22) * 0.7, r.label, !!r.on, a, 13)}</g>
  const val = r.value ?? "", ax = a === "end" ? x + w : x, room = h - 18
  if (r.kind === "dm") { const c = Math.min(3.6, room / 7, w / (val.length * 6)); return <g key={k}>{print(ax, y + 11, r.label, false, a, 12)}{dm(val, a === "end" ? ax - val.length * 6 * c : ax, y + 18, c)}</g> }
  const units = [...val].reduce((v, ch) => v + (ch === ":" ? 5 : ch === "." ? 0 : 14.5), 0), vh = Math.min(room, (w / units) * 20)
  return <g key={k}>{print(ax, y + 11, r.label, false, a, 12)}{digits(val, ax, y + 18, vh, a)}</g>
}
/** One scene on a vfd or lcd screen. */
export function SegmentScene({ face, scene, cols, rows }: { face: "vfd" | "lcd"; scene: Scene; cols: number; rows: number }) {
  const ref = React.useRef<SVGSVGElement>(null), secs = useSceneTime(ref, 20), t = REDUCED ? STILL[scene] : secs
  const W = cols * 100, H = rows * 100, shape = shapeOf(cols, rows), draw = (face === "vfd" ? V : L)[scene](t, ""), fit = FIT[face][scene], reads = fit.read(t)
  const P = 12, hh = H - 2 * P, primary = reads.find((r) => r.kind !== "word"), words = reads.filter((r) => r.kind === "word")
  let body: React.ReactNode
  if (fit.native) {
    /* a matrix is drawn at its own pitch for every size; a panel or a large screen adds its printed caption */
    const cap = (shape === "panel" || shape === "large") && fit.caption, top = cap ? 28 : P
    body = <>{cap && <>{print(P + 4, 22, cap[0], true)}{print(W - P - 4, 22, cap[1], false, "end")}</>}<g transform={`translate(${P} ${top})`}>{fit.native(t, W - 2 * P, H - top - P)}</g></>
  } else if (shape === "panel" || shape === "large") body = fitted(draw, [0, 0, 400, 200], 0, 0, W, H).node
  else if (shape === "portrait") {
    const rh = 66, top = H - P - reads.length * rh
    const hh2 = (reads.length ? top - 8 : H - P) - P
    body = <>{fit.hero ? <g transform={`translate(${P} ${P})`}>{fit.hero(t, W - 2 * P, hh2)}</g> : fitted(draw, fit.crop, P, P, W - 2 * P, hh2).node}{reads.map((r, i) => readout(r, P, top + i * rh, W - 2 * P, rh - 6, "start", i))}</>
  } else if ((!primary && !words.length) || (shape === "chip" && fit.hero)) body = fit.hero ? <g transform={`translate(${P} ${P})`}>{fit.hero(t, W - 2 * P, hh)}</g> : fitted(draw, fit.crop, P, P, W - 2 * P, hh).node
  else {
    const wordW = shape === "strip" && words.length ? 96 : 0, numW = primary ? (shape === "chip" ? W * 0.42 : W * 0.3) : 0
    const room = W - 2 * P - numW - wordW - (numW ? 12 : 0), hero = fit.hero ? { node: <g transform={`translate(${P} ${P})`}>{fit.hero(t, room, hh)}</g>, w: room } : fitted(draw, fit.crop, P, P, room, hh, "start"), nx = P + hero.w + 14
    body = <>{hero.node}{primary && readout(primary, nx, P, W - P - wordW - nx - (wordW ? 16 : 0), hh, "end", "p")}
      {words.map((r, i) => shape === "strip" ? readout(r, W - P - wordW, P + 4 + i * 24, wordW, 22, "end", `w${i}`) : null)}</>
  }
  return <svg ref={ref} className={face === "vfd" ? "sk-vfd" : "sk-lcd"} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={`${SCENE_INFO[scene].name}: ${SCENE_INFO[scene].shows}`}>{body}</svg>
}
