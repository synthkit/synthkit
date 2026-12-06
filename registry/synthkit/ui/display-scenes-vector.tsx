"use client"
/* Display scenes on the vector face: twelve objects drawn in line, as a colour OLED draws them. Every scene keeps
   one standard:
   - One line weight, 1.5 units at 100 a cell, for every line in the drawing. A heavier mark is a state (a lit hit, a
     needle's red zone), not a style.
   - A solid part (a pipe, an arm, tape, a handle) is drawn as an outline with thickness: two lines with rounded
     ends, never one thick stroke.
   - Caps and joins are round; corners have a radius. Built from circles, arcs and straight lines, not freehand
     curves.
   - Each object is one colour. Connecting structure is dim; one or two featured parts take an accent; ink is for the
     part that matters most.
   - Fill is for state only: something lit, a liquid, a level.
   - Small details (graduations, screws, rivets) at the same weight, so the drawing reads as one hand.
   - The drawing fills the glass. Words are few and small, set where a maker would print them.
   - Our own objects only. A scene never echoes another screen's drawing, layout or parameter footer.

   Each scene has four compositions, each drawn in its own design box and fitted to the glass: wide (400 by 200, for a
   panel or a large screen), portrait (200 by 300), strip (400 by 100) and chip (200 by 100). Line weight and print size
   are kept in the glass's own units (a hundred to a cell), so every size reads as one hand. Nothing moves for reduced
   motion: each scene holds a chosen moment. */
import * as React from "react"
import { SCENE_INFO, shapeOf, useSceneTime, PATCHES, level, DRUMS, BREAK, RUNES, REDUCED, type Scene } from "@/components/synthkit/display-scenes"

const SW = 1.5
const C1 = "var(--sk-vector-1)", C2 = "var(--sk-vector-2)", C3 = "var(--sk-vector-3)", C4 = "var(--sk-vector-4)", INK = "var(--sk-vector-ink)", DIM = "var(--sk-vector-dim)", BLACK = "#000", FAINT = "#2a2a30"
const COL = [C1, C2, INK, C3]
const R2D = 180 / Math.PI, TAU = Math.PI * 2
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x))
type Key = React.Key | undefined

/* ---------- drawing at a scale: K turns design units back into glass units for line weight and print ---------- */
let K = 1
/** Builds a part drawn at scale s, keeping its lines and print at the glass's weight. */
function sub<T>(s: number, draw: () => T): T { const prev = K; K = prev / s; try { return draw() } finally { K = prev } }
const st = (stroke: string = INK, w = SW, fill = "none", op?: number): React.CSSProperties => ({ stroke, strokeWidth: w * K, fill, opacity: op, strokeLinecap: "round", strokeLinejoin: "round" })
const Ln = (x1: number, y1: number, x2: number, y2: number, c: string = INK, w = SW, k?: Key, op?: number, dash?: string) => <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} style={{ ...st(c, w, "none", op), strokeDasharray: dash }} />
const Ci = (cx: number, cy: number, r: number, c: string = INK, w = SW, fill = "none", k?: Key, op?: number) => <circle key={k} cx={cx} cy={cy} r={Math.max(0, r)} style={st(c, w, fill, op)} />
const Rr = (x: number, y: number, w: number, h: number, r: number, c: string = INK, fill = "none", sw = SW, k?: Key) => <rect key={k} x={x} y={y} width={w} height={h} rx={r} style={st(c, sw, fill)} />
const Pa = (d: string, c: string = INK, w = SW, fill = "none", k?: Key, op?: number, dash?: string) => <path key={k} d={d} style={{ ...st(c, w, fill, op), strokeDasharray: dash }} />
/** A solid part with thickness: two lines with rounded ends, `inner` apart. */
const Tube = (d: string, c: string = INK, inner = 3, k?: Key) => <g key={k}><path d={d} style={st(c, inner + 2 * SW)} /><path d={d} style={st(BLACK, inner)} /></g>
type TextOpts = { a?: "start" | "middle" | "end"; fill?: string; size?: number; k?: Key }
/** Print: small capitals in the print face. It keeps its glass size on a screen drawn larger than its design, and
    shrinks a little (to 85%) on one drawn smaller, so it never crowds a fitted drawing. */
const tx = (x: number, y: number, t: string, o: TextOpts = {}) => <text key={o.k} className="sk-vec-print" x={x} y={y} textAnchor={o.a} style={{ fill: o.fill, fontSize: Math.max(10, o.size ?? 11) * Math.min(K, 1.15) }}>{t}</text>
/** Numbers in the numerals face, sized to the drawing. */
const big = (x: number, y: number, t: string, size: number, o: TextOpts = {}) => <text key={o.k} className="sk-vec-thin sk-vec-num" x={x} y={y} fontSize={size} textAnchor={o.a} style={{ fill: o.fill }}>{t}</text>
/** Words set large in the thin face, sized to the drawing. */
const thin = (x: number, y: number, t: string, size: number, o: TextOpts = {}) => <text key={o.k} className="sk-vec-thin" x={x} y={y} fontSize={size} textAnchor={o.a} style={{ fill: o.fill }}>{t}</text>
const pol = (cx: number, cy: number, r: number, a: number) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const
const sparkle = (x: number, y: number, s: number, c: string, k?: Key) => <g key={k}>{Ln(x - s, y, x + s, y, c)}{Ln(x, y - s, x, y + s, c)}</g>
const burst = (x: number, y: number, d: number, n: number, c: string, op = 1, len = 5) => Array.from({ length: n }, (_, j) => { const a = (j / n) * TAU; return Ln(x + Math.cos(a) * d, y + Math.sin(a) * d, x + Math.cos(a) * (d + len), y + Math.sin(a) * (d + len), j % 2 ? c : INK, SW, `b${j}`, op) })
function runeSegs(r: readonly string[]) {
  const on = (x: number, y: number) => r[y]?.[x] === "1", segs: number[][] = []
  for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) if (on(x, y)) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) if (on(x + dx, y + dy) && !(dx && dy && (on(x + dx, y) || on(x, y + dy)))) segs.push([x, y, x + dx, y + dy])
  return segs
}
/** One of our runes, as strokes from cell to cell; (x, y) is its top-left, s its cell. */
const rune = (i: number, x: number, y: number, s: number, c: string, k?: Key) => <g key={k}>{runeSegs(RUNES[i % RUNES.length]).map((g, n) => Ln(x + g[0] * s, y + g[1] * s, x + g[2] * s, y + g[3] * s, c, SW, n))}</g>
const sliceWave = (s: number, of: number, x0: number, w: number, y: number, a: number) => { const from = Math.floor((s / of) * BREAK.length), to = Math.floor(((s + 1) / of) * BREAK.length), out: string[] = []; for (let i = from; i < to; i++) out.push(`${x0 + ((i - from) / (to - from - 1)) * w},${y - BREAK[i] * a}`); return out.join(" ") }
const shrink = (s: number, x: number, y: number, draw: () => React.ReactNode) => <g transform={`translate(${x} ${y}) scale(${s})`}>{sub(s, draw)}</g>

type Ctx = { t: number; id: string }
type Design = (c: Ctx) => React.ReactNode
type Layouts = { wide: Design; portrait: Design; strip: Design; chip: Design }
const BOX = { wide: [400, 200], portrait: [200, 300], strip: [400, 100], chip: [200, 100] } as const

/* ======================= transport: a tape deck ======================= */
type DeckOpts = { cs: readonly (readonly [number, number])[]; F: number; guides: readonly (readonly [number, number])[]; heads: { xs: number[]; y: number }; capstan?: [number, number]; counter?: [number, number]; foot?: number }
function deck({ t, id }: Ctx, o: DeckOpts, W: number, H: number) {
  const s = o.F / 60, pos = 134 + t, k = (pos % 300) / 300, packs = [(22 + 30 * (1 - k)) * s, (22 + 30 * k) * s], hs = Math.min(1, s * 1.2)
  /* the tape leaves each pack along its tangent to the guide, so it starts on the pack's edge, and runs behind the
     reel's flange: it shows only through the windows */
  const tan = (j: number) => { const [x, y] = o.cs[j], [gx, gy] = o.guides[j], r = packs[j], d = Math.hypot(gx - x, gy - y), base = Math.atan2(gy - y, gx - x), al = Math.acos(Math.min(1, r / d)); return pol(x, y, r, j ? base + al : base - al) }
  const [lx, ly] = tan(0), [rx, ry] = tan(1), path = `M ${lx} ${ly} L ${o.guides[0][0]} ${o.guides[0][1]} L ${o.guides[1][0]} ${o.guides[1][1]} L ${rx} ${ry}`
  const turn = (j: number) => (t * 50 * s) / packs[j]
  const wins = (j: number) => { const [x, y] = o.cs[j], a = turn(j), r2 = 52 * s, r1 = 21 * s, p = (r: number, q: number) => `${x + Math.cos(q) * r} ${y + Math.sin(q) * r}`; return [0, 1, 2].map((n) => { const a0 = n * TAU / 3 + a - 0.56, a1 = n * TAU / 3 + a + 0.56; return `M ${p(r2, a0)} A ${r2} ${r2} 0 0 1 ${p(r2, a1)} L ${p(r1, a1)} A ${r1} ${r1} 0 0 0 ${p(r1, a0)} Z` }) }
  const n = Math.floor(pos * 3), roll = (pos * 3) % 1, digits = String(n % 10000).padStart(4, "0")
  return <><defs>{o.counter && <clipPath id={`${id}c`}><rect x={o.counter[0] + 2} y={o.counter[1] + 2} width={68} height={22} /></clipPath>}
      {[0, 1].map((j) => <mask key={j} id={`${id}m${j}`}><rect x={0} y={0} width={W} height={H} fill="white" />{wins(j).map((d, i) => <path key={i} d={d} fill="black" />)}</mask>)}</defs>
    {Tube(path, C3, 1)}<path d={path} style={{ ...st(INK, 1, "none", 0.7), strokeDasharray: `${K} ${11 * K}`, strokeDashoffset: -t * 50 }} />
    {[0, 1].map((j) => { const [x, y] = o.cs[j], rings: number[] = []; for (let r = 16 * s; r < packs[j]; r += Math.max(2.5 * s, 2)) rings.push(r); return <g key={j}>{rings.map((r) => Ci(x, y, r, C3, 1, "none", r, 0.4))}{Ci(x, y, packs[j], C3)}</g> })}
    {[0, 1].map((j) => { const [x, y] = o.cs[j], a = turn(j); return <g key={`f${j}`}>
      <circle cx={x} cy={y} r={o.F} mask={`url(#${id}m${j})`} style={{ fill: BLACK }} />
      {wins(j).map((d, i) => Pa(d, DIM, SW, "none", i))}{Ci(x, y, o.F, INK)}{Ci(x, y, o.F - 4 * s, DIM, 1)}
      {Ci(x, y, 13 * s, INK, SW, BLACK)}{[0, 1, 2].map((m) => { const q = m * TAU / 3 + a + 1; return Ln(...pol(x, y, 8 * s, q), ...pol(x, y, 13 * s, q), INK, SW, `k${m}`) })}{Ci(x, y, 4 * s, DIM)}</g> })}
    {o.guides.map(([gx, gy], i) => Ci(gx, gy + 5 * hs, 5 * hs, INK, SW, BLACK, `g${i}`))}
    {o.capstan && <>{Ci(o.capstan[0], o.capstan[1], 2.5, INK, SW, INK)}<g transform={`rotate(${t * 300} ${o.capstan[0]} ${o.capstan[1] + 12})`}>{Ci(o.capstan[0], o.capstan[1] + 12, 7)}{Ln(o.capstan[0], o.capstan[1] + 7, o.capstan[0], o.capstan[1] + 9)}</g></>}
    {o.heads.xs.map((x, i) => { const c = o.heads.xs.length === 1 ? C2 : [C1, C3, C2][i]; return <g key={`h${i}`}>{Rr(x - 8 * hs, o.heads.y, 16 * hs, 18 * hs, 3, c, BLACK)}{Ln(x, o.heads.y, x, o.heads.y + 5 * hs, c)}</g> })}
    {o.counter && (() => { const [cx0, cy0] = o.counter; return <>
      {Rr(cx0, cy0, 72, 26, 4, INK, BLACK)}
      <g clipPath={`url(#${id}c)`}>{digits.split("").map((d, i) => { const x = cx0 + 11 + i * 17, last = i === 3; return <g key={i}>{big(x, cy0 + 19 - (last ? roll * 22 : 0), d, 15, { a: "middle" })}{last && big(x, cy0 + 41 - roll * 22, String((Number(d) + 1) % 10), 15, { a: "middle" })}</g> })}</g>
      {[1, 2, 3].map((i) => Ln(cx0 + 2 + i * 17, cy0 + 2, cx0 + 2 + i * 17, cy0 + 24, DIM, 1, i))}
      <path d={`M ${cx0 - 18} ${cy0 + 7} l 10 6 l -10 6 z`} style={{ fill: C2 }} />{Ci(cx0 + 86, cy0 + 13, 4, DIM)}</> })()}
    {o.foot && <>{tx(14, o.foot, "SIDE A")}{tx(W - 14, o.foot, "7½ IPS", { a: "end" })}</>}</>
}
const transport: Layouts = {
  wide: (c) => deck(c, { cs: [[86, 84], [314, 84]], F: 60, guides: [[138, 159], [262, 159]], heads: { xs: [176, 200, 224], y: 160 }, capstan: [246, 165], counter: [164, 12], foot: 192 }, 400, 200),
  portrait: (c) => deck(c, { cs: [[53, 140], [147, 140]], F: 46, guides: [[62, 216], [138, 216]], heads: { xs: [82, 100, 118], y: 217 }, counter: [64, 40], foot: 286 }, 200, 300),
  strip: (c) => deck(c, { cs: [[52, 50], [348, 50]], F: 44, guides: [[150, 80], [250, 80]], heads: { xs: [178, 200, 222], y: 81 }, counter: [164, 12] }, 400, 100),
  chip: (c) => deck(c, { cs: [[50, 50], [150, 50]], F: 43, guides: [[86, 84], [114, 84]], heads: { xs: [100], y: 85 } }, 200, 100),
}

/* ======================= browser: a card drawer ======================= */
type CardOpts = { x0: number; x1: number; top0: number; step: number; inset: number; lift: number; tab: [number, number]; name: number; drawer: [number, number, number, number]; header?: number; W: number }
function cards({ t }: Ctx, o: CardOpts) {
  const n = PATCHES.length, sel = Math.floor(t / 2.6) % n, k = (t / 2.6) % 1, lift = o.lift * ease(k / 0.25) * (1 - ease((k - 0.82) / 0.18)), [tw, th] = o.tab, [dx, dy, dw, dh] = o.drawer, base = dy + dh, roomy = dh > 40
  return <>{Array.from({ length: n }, (_, j) => n - 1 - j).map((i) => {
    const on = i === sel, yt = o.top0 - i * o.step - (on ? lift : 0), x0 = o.x0 + i * o.inset, x1 = o.x1 - i * o.inset, tx0 = x0 + (x1 - x0 - tw) * [0.06, 0.5, 0.94][i % 3]
    return <g key={i}>
      {Pa(`M ${tx0} ${yt} V ${yt - th + 3} Q ${tx0} ${yt - th} ${tx0 + 3} ${yt - th} H ${tx0 + tw - 3} Q ${tx0 + tw} ${yt - th} ${tx0 + tw} ${yt - th + 3} V ${yt}`, on ? C1 : DIM, SW, BLACK)}
      {th >= 11 && tx(tx0 + tw / 2, yt - 3, String(i + 1).padStart(2, "0"), { a: "middle", size: 10, fill: on ? C1 : undefined })}
      {Pa(`M ${x0} ${base} V ${yt + 3} Q ${x0} ${yt} ${x0 + 3} ${yt} H ${x1 - 3} Q ${x1} ${yt} ${x1} ${yt + 3} V ${base}`, on ? INK : DIM, SW, BLACK)}
      {on && lift > o.name * 0.6 && <>{thin(x0 + o.name * 0.7, yt + o.name * 1.25, PATCHES[i], o.name)}{roomy && <>{tx(x1 - 16, yt + 26, `NO. ${String(i + 1).padStart(2, "0")}`, { a: "end", size: 10 })}{Ln(x0 + 16, yt + 38, x1 - 16, yt + 38, DIM, 1)}{Ln(x0 + 16, yt + 47, x1 - 16, yt + 47, DIM, 1)}</>}</>}
    </g>
  })}
    {Rr(dx, dy, dw, dh, roomy ? 6 : 4, INK, BLACK)}{roomy && Rr(dx + 8, dy + 8, dw - 16, dh - 16, 4, DIM, "none", 1)}
    {roomy ? <>{Rr(dx + dw * 0.09, dy + dh / 2 - 13, Math.min(96, dw * 0.36), 26, 3, INK)}{tx(dx + dw * 0.09 + Math.min(96, dw * 0.36) / 2, dy + dh / 2 + 4, "BANK 02", { a: "middle", fill: INK })}</> : Rr(dx + dw * 0.1, dy + dh / 2 - 5, dw * 0.22, 10, 2, DIM, "none", 1)}
    {Tube(`M ${dx + dw * 0.62} ${dy + dh / 2} H ${dx + dw * 0.84}`, INK, roomy ? 6 : 4)}
    {o.header != null && <>{tx(14, o.header, "PATCHES")}{tx(o.W - 14, o.header, `${sel + 1} / ${n}`, { a: "end", fill: INK })}</>}</>
}
const browser: Layouts = {
  wide: (c) => cards(c, { x0: 44, x1: 356, top0: 110, step: 8, inset: 5, lift: 50, tab: [56, 12], name: 20, drawer: [30, 126, 340, 66], header: 24, W: 400 }),
  portrait: (c) => cards(c, { x0: 20, x1: 180, top0: 196, step: 9, inset: 3, lift: 72, tab: [40, 12], name: 18, drawer: [10, 214, 180, 76], header: 24, W: 200 }),
  strip: (c) => cards(c, { x0: 64, x1: 336, top0: 66, step: 2.5, inset: 4, lift: 42, tab: [42, 7], name: 16, drawer: [50, 72, 300, 26], W: 400 }),
  chip: (c) => cards(c, { x0: 22, x1: 178, top0: 66, step: 2.5, inset: 2, lift: 42, tab: [28, 7], name: 15, drawer: [12, 72, 176, 26], W: 200 }),
}

/* ======================= levels: a pair of VU meters ======================= */
/** One meter, drawn in a 182 by 176 box at (x0, y0), scaled by s. Compact drops the small print. */
function meter(x0: number, y0: number, s: number, val: number, name: string, compact: boolean) {
  return <g key={name} transform={`translate(${x0} ${y0}) scale(${s})`}>{sub(s, () => {
    const cx = 91, py = 156, r = 112, A = (q: number) => (-44 + 88 * q) * Math.PI / 180, P = (q: number, rr: number) => [cx + Math.sin(A(q)) * rr, py - Math.cos(A(q)) * rr] as const
    const fr = (db: number) => Math.pow(10, db / 20) / Math.pow(10, 3 / 20)
    const arc = (a: number, b: number, rr: number) => { const [x1, y1] = P(a, rr), [x2, y2] = P(b, rr); return `M ${x1} ${y1} A ${rr} ${rr} 0 0 1 ${x2} ${y2}` }
    const [nx, ny] = P(Math.min(1.03, val), r + 4), db = 20 * Math.log10(Math.max(0.01, val) / fr(0)), peak = val > 0.86, tight = K > 1.1
    return <>
      {Rr(0, 0, 182, 176, 10, INK)}{Rr(8, 8, 166, 118, 6, DIM, "none", 1)}
      {[[7, 7], [175, 7], [7, 169], [175, 169]].map(([x, y], i) => <g key={i}>{Ci(x, y, 2.5, DIM, 1)}{Ln(x - 1.5, y + 1.5, x + 1.5, y - 1.5, DIM, 1)}</g>)}
      {Pa(arc(fr(-20), fr(0), r), INK, 1)}{Tube(arc(fr(0), 1, r + 3), C3, 2)}
      {[-20, -15, -10, -8, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3].map((d) => { const b = [-20, -10, -5, 0, 3].includes(d), [x1, y1] = P(fr(d), r), [x2, y2] = P(fr(d), r - (b ? 9 : 5)); return Ln(x1, y1, x2, y2, d > 0 ? C3 : INK, SW, d) })}
      {!compact && [-20, -10, -5, 0, 3].map((d) => { const [x, y] = P(fr(d), r - 20); return tx(x, y + 3, d > 0 ? `+${d}` : String(d), { a: "middle", size: 10, fill: d > 0 ? C3 : INK, k: `n${d}` }) })}
      {thin(cx, 88, "VU", 16, { a: "middle", fill: DIM })}
      {Ln(...P(Math.min(1.03, val), 52), nx, ny, INK)}{Rr(9, 106, 164, 19, 4, DIM, BLACK, 1)}
      {tx(14, 152, name, { fill: INK, size: compact ? 16 : 12 })}{!compact && tx(91, 152, `${db >= 0 ? "+" : ""}${db.toFixed(1)} DB`, { a: "middle", size: 10 })}
      {Ci(162, 147, 6, DIM, 1)}{Ci(162, 147, 3.5, peak ? C3 : DIM, SW, peak ? C3 : "none")}{!compact && !tight && tx(150, 152, "PEAK", { a: "end", size: 10 })}
    </>
  })}</g>
}
const vu = (t: number) => { const f = t * 9; return [level(0.62, f, 0), level(0.58, f, 1)] }
const levels: Layouts = {
  wide: ({ t }) => { const v = vu(t); return <>{meter(12, 12, 1, v[0], "L", false)}{meter(206, 12, 1, v[1], "R", false)}</> },
  portrait: ({ t }) => { const v = vu(t), s = 0.8; return <>{meter(100 - 91 * s, 6, s, v[0], "L", false)}{meter(100 - 91 * s, 154, s, v[1], "R", false)}</> },
  strip: ({ t }) => { const v = vu(t), s = 0.52, db = 20 * Math.log10(Math.max(0.01, (v[0] + v[1]) / 2) / Math.pow(10, -3 / 20)); return <>{meter(8, 4, s, v[0], "L", true)}{meter(400 - 8 - 182 * s, 4, s, v[1], "R", true)}{tx(200, 30, "MASTER", { a: "middle" })}{big(200, 70, `${db >= 0 ? "+" : ""}${db.toFixed(1)}`, 26, { a: "middle" })}{tx(200, 90, "DB", { a: "middle" })}</> },
  chip: ({ t }) => { const v = vu(t), s = 0.52; return <>{meter(6, 4, s, v[0], "L", true)}{meter(200 - 6 - 182 * s, 4, s, v[1], "R", true)}</> },
}

/* ======================= sequencer: euclid rings ======================= */
type RingOpts = { cx: number; cy: number; s: number; list?: [number, number, number]; step?: [number, number, number]; header?: [number, number]; bpm?: boolean }
function rings({ t }: Ctx, o: RingOpts) {
  const ph = t * 4, step = Math.floor(ph) % 16, { cx, cy, s } = o, radii = [86, 68, 50, 32].map((r) => r * s), ang = (j: number) => -Math.PI / 2 + j * Math.PI / 8, m = Math.max(s, 0.6)
  return <>{DRUMS.map(([name, steps], r) => {
    const R = radii[r], hits = steps.map((on, j) => (on ? pol(cx, cy, R, ang(j)) : null)).filter(Boolean) as (readonly [number, number])[]
    return <g key={name}>{Ci(cx, cy, R, DIM, 1)}
      {hits.length > 1 && <polygon points={hits.map((p) => p.join(",")).join(" ")} style={st(COL[r], 1, "none", 0.45)} />}
      {steps.map((on, j) => { const a = ang(j); if (!on) return Ci(...pol(cx, cy, R, a), 1.2 * m, DIM, 1, DIM, j)
        const now = j === step, l = (now ? 8 : 5) * m
        return <g key={j}>{Ln(...pol(cx, cy, R - l, a), ...pol(cx, cy, R + l, a), COL[r], 4 * m)}{now && burst(...pol(cx, cy, R, a), 11 * m, 6, COL[r], 1, 5 * m)}</g> })}
    </g>
  })}
    {Ln(cx, cy, ...pol(cx, cy, 94 * s, -Math.PI / 2 + (ph * Math.PI) / 8))}{Ci(cx, cy, 4 * m, INK, SW, BLACK)}
    {o.header && tx(o.header[0], o.header[1], "PATTERN A")}
    {o.list && DRUMS.map(([name, steps], r) => { const [x, y0, dy] = o.list!, y = y0 + r * dy, hit = steps[step]; return <g key={name}>{Ln(x, y - 4, x + 10, y - 4, COL[r], 4)}{tx(x + 18, y, name, { fill: hit ? INK : undefined })}{tx(x + 96, y, `${steps.filter(Boolean).length}/16`, { a: "end", size: 10 })}</g> })}
    {o.step && <>{tx(o.step[0], o.step[1] - o.step[2] * 1.15, "STEP", { a: "end" })}{big(o.step[0], o.step[1], String(step + 1).padStart(2, "0"), o.step[2], { a: "end", fill: C3 })}{o.bpm && tx(o.step[0], o.step[1] + 20, "124 BPM", { a: "end", fill: INK })}</>}</>
}
const sequencer: Layouts = {
  wide: (c) => rings(c, { cx: 200, cy: 100, s: 1, list: [14, 70, 22], step: [386, 104, 30], header: [14, 24], bpm: true }),
  portrait: (c) => rings(c, { cx: 100, cy: 116, s: 1, list: [14, 232, 18], step: [186, 268, 28], header: [14, 24] }),
  strip: (c) => rings(c, { cx: 52, cy: 50, s: 0.5, list: [118, 25, 20], step: [386, 78, 30] }),
  chip: (c) => rings(c, { cx: 52, cy: 50, s: 0.5, step: [190, 74, 32] }),
}

/* ======================= sampler: whack-a-slice ======================= */
type MoleOpts = { holes: (readonly [number, number])[]; S: number; seq: number[]; wave?: [number, number, number]; hits?: [number, number]; rest: [number, number]; anchor: [number, number] }
function moles({ t, id }: Ctx, o: MoleOpts) {
  /* One timeline per mole, so nothing jumps: two steps before its turn it peeks, then peeks higher, then on its turn it
     rises, takes the mallet, squashes, and sinks dizzy. The mallet rests at the centre, goes out to strike and comes
     back; its handle keeps one length and leans towards the top centre. */
  const { seq, holes, S } = o, L = seq.length, f = t * 1.1, step = Math.floor(f), p = seq[step % L] % holes.length, k = f % 1, D = 28, TALL = 62
  const turnOf = (i: number) => { for (let q = step - 1; q <= step + 2; q++) if (seq[((q % L) + L) % L] % holes.length === i && f >= q - 2 && f < q + 1) return q; return null }
  const state = (i: number) => {
    const q = turnOf(i); if (q === null) return { h: 0, dizzy: false, u: -9 }
    const u = f - q, h = u < -1 ? 0.16 * ease(u + 2) : u < 0 ? 0.16 + 0.16 * ease(u + 1) : u < 0.26 ? 0.32 + 0.68 * ease(u / 0.26) : u < 0.62 ? 1 : 1 - ease((u - 0.62) / 0.32)
    const sq = u < 0.34 ? 0 : u < 0.38 ? ease((u - 0.34) / 0.04) : u < 0.56 ? 1 : u < 0.66 ? 1 - ease((u - 0.56) / 0.1) : 0
    return { h: h * (1 - 0.3 * sq), dizzy: u >= 0.34, u }
  }
  const mole = (i: number) => {
    const { h: amt, dizzy } = state(i), h = TALL * amt, top = -h, c = COL[i % 4]
    if (h < 0.5) return null
    return <>{Pa(`M ${-D} 4 V ${top + D} A ${D} ${D} 0 0 1 ${D} ${top + D} V 4`, c, SW, BLACK)}
      {dizzy ? [-9, 9].map((dx) => <g key={dx}>{Ln(dx - 4, top + 16, dx + 4, top + 24)}{Ln(dx + 4, top + 16, dx - 4, top + 24)}</g>) : [-9, 9].map((dx) => <g key={dx}>{Ci(dx, top + 20, 4, INK, SW, BLACK)}{Ci(dx + 1, top + 21, 1.8, INK, SW, INK)}</g>)}
      <ellipse cx={0} cy={top + 32} rx={6} ry={4} style={{ fill: C3 }} />
      {[-1, 1].map((sg) => <g key={sg}>{Ln(sg * 9, top + 33, sg * 24, top + 29, DIM, 1)}{Ln(sg * 9, top + 36, sg * 24, top + 38, DIM, 1)}</g>)}
      {Rr(-4, top + 37, 8, 6, 1.5, INK, BLACK, 1)}{Ln(0, top + 37, 0, top + 43, INK, 1)}
      <polyline points={sliceWave(i, holes.length, -18, 36, top + 56, 7)} style={st(c, 1)} /></>
  }
  const cur = state(p), [ax, ay] = holes[p], [rx0, ry0] = o.rest, go = k < 0.22 ? ease(k / 0.22) : k < 0.66 ? 1 : 1 - ease((k - 0.66) / 0.3)
  const hRef = k < 0.5 ? cur.h : 0.7 + 0.3 * ease((k - 0.5) / 0.16), headY = ay - (13 + TALL * (go < 1 ? 1 : hRef)) * S
  const lift = k < 0.26 ? 1 : k < 0.34 ? 1 - ease((k - 0.26) / 0.08) : k < 0.5 ? 0 : k < 0.66 ? ease((k - 0.5) / 0.16) : 1
  const sx = rx0 + (ax - rx0) * go, sy = ry0 + (headY - ry0) * go + 1.5 * S * Math.sin(t * 2.4) * (1 - go), LH = 62 * S
  const dx = o.anchor[0] - sx, dy = o.anchor[1] - sy, dl = Math.hypot(dx, dy) || 1, gx = sx + (dx / dl) * LH, gy = sy + (dy / dl) * LH
  const phi0 = Math.atan2(sy - gy, sx - gx), phi = phi0 - 0.9 * lift * go * Math.cos(phi0), hx = gx + Math.cos(phi) * LH, hy = gy + Math.sin(phi) * LH
  const dizzyT = cur.u - 0.34, sw = o.wave ? o.wave[2] / holes.length : 0
  return <><defs>{holes.map(([x, y], i) => <clipPath key={i} id={`${id}h${i}`}><rect x={x - 40 * S} y={0} width={80 * S} height={y} /></clipPath>)}</defs>
    {o.wave && (() => { const [wx, wy, ww] = o.wave; return <><polyline points={sliceWave(0, 1, wx, ww, wy + 12, 10)} style={st(INK, 1)} />
      {Array.from({ length: holes.length + 1 }, (_, s) => Ln(wx + s * sw, wy, wx + s * sw, wy + 24, s < holes.length ? COL[s % 4] : DIM, 1, s))}{Ln(wx + 2 + p * sw, wy + 29, wx - 2 + (p + 1) * sw, wy + 29, COL[p % 4], 3)}</> })()}
    {o.hits && <>{tx(o.hits[0], o.hits[1], "HITS", { a: "end", size: 10 })}{big(o.hits[0], o.hits[1] + 22, String(step % 100).padStart(2, "0"), 18, { a: "end", fill: C3 })}</>}
    {holes.map(([x, y], i) => <g key={i}>{shrink(S, x, y, () => <><ellipse cx={0} cy={0} rx={38} ry={9} style={{ fill: BLACK }} />{Pa("M -38 0 A 38 9 0 0 1 38 0", DIM)}{Pa("M -30 1 A 30 6 0 0 1 30 1", FAINT, 1)}</>)}
      <g clipPath={`url(#${id}h${i})`}>{shrink(S, x, y, () => mole(i))}</g>
      {shrink(S, x, y, () => <>{Pa("M -38 0 A 38 9 0 0 0 38 0", i === p ? INK : DIM)}{Pa("M -46 4 Q -42 -2 -38 0", DIM, 1)}{Pa("M 46 4 Q 42 -2 38 0", DIM, 1)}</>)}</g>)}
    {dizzyT > 0 && dizzyT < 0.3 && [0, 1, 2].map((j) => { const a = (j / 3) * TAU + t * 5; return <g key={j} style={{ opacity: 1 - dizzyT / 0.3 }}>{sparkle(ax + Math.cos(a) * 34 * S, ay - (TALL * cur.h + 4) * S + Math.sin(a) * 8 * S, 4 * S, j % 2 ? C4 : INK)}</g> })}
    {Tube(`M ${gx} ${gy} L ${hx} ${hy}`, C3, 4 * S)}{Ci(gx, gy, 4 * S, C3, SW, BLACK)}
    <g transform={`translate(${hx} ${hy}) rotate(${phi * R2D}) scale(${S})`}>{sub(S, () => <>{Rr(-14, -24, 28, 48, 8, INK, BLACK)}{Ln(-14, -12, 14, -12, DIM, 1)}{Ln(-14, 12, 14, 12, DIM, 1)}</>)}</g></>
}
const SEQ8 = [0, 5, 2, 7, 1, 4, 6, 3, 0, 2, 5, 1, 7, 4, 3, 6], SEQ4 = [0, 2, 1, 3, 2, 0, 3, 1]
const sampler: Layouts = {
  wide: (c) => moles(c, { holes: Array.from({ length: 8 }, (_, i) => [52 + (i % 4) * 98, i < 4 ? 120 : 188] as const), S: 1, seq: SEQ8, wave: [14, 12, 316], hits: [386, 18], rest: [200, 104], anchor: [200, 28] }),
  portrait: (c) => moles(c, { holes: Array.from({ length: 8 }, (_, i) => [54 + (i % 2) * 92, 112 + Math.floor(i / 2) * 60] as const), S: 0.78, seq: SEQ8, wave: [14, 12, 136], hits: [186, 18], rest: [100, 150], anchor: [100, 40] }),
  strip: (c) => moles(c, { holes: Array.from({ length: 8 }, (_, i) => [28 + i * 49, 90] as const), S: 0.5, seq: SEQ8, rest: [200, 50], anchor: [200, 4] }),
  chip: (c) => moles(c, { holes: Array.from({ length: 4 }, (_, i) => [28 + i * 48, 90] as const), S: 0.5, seq: SEQ4, rest: [100, 50], anchor: [100, 4] }),
}

/* ======================= tuner: a sprung needle ======================= */
/** Each pluck starts sharp or flat and settles; the needle is a damped spring chasing it, and falls back to its stop
    when the string dies away. */
function pluck(t: number) {
  const P = 6, n = Math.floor(t / P), tau = t % P, on = 4.6, c0 = [14, -9, 22, -16, 7, -24][n % 6]
  const goal = (q: number) => c0 * Math.exp(-q / 1.1) + 0.8 * Math.sin(q * 5.3) * Math.exp(-q / 2)
  const damp = (q: number) => Math.exp(-6 * q) * (Math.cos(11 * q) + 0.55 * Math.sin(11 * q))
  const sig = tau < on, g = sig ? goal(tau) : -50, v = Math.max(-54, sig ? goal(tau) + (-50 - goal(0)) * damp(tau) : -50 + (goal(on) + 50) * damp(tau - on))
  return { v, g, sig, ok: sig && Math.abs(g) <= 2, note: ["E2", "A2", "D3", "G3", "B3", "E4"][n % 6] }
}
type Pluck = ReturnType<typeof pluck>
const status = (p: Pluck) => (!p.sig ? "PLUCK" : p.ok ? "IN TUNE" : `${p.g > 0 ? "+" : ""}${Math.round(p.g)} CENTS`)
const needleCol = (p: Pluck) => (p.ok ? C2 : p.sig ? C3 : DIM)
function arcTuner(p: Pluck, cx: number, cy: number, r: number, span: number, from: number) {
  const A = (q: number) => (q / 50) * span, P = (q: number, rr: number) => pol(cx, cy, rr, -Math.PI / 2 + A(q))
  const arc = (a: number, b: number, rr: number) => { const [x1, y1] = P(a, rr), [x2, y2] = P(b, rr); return `M ${x1} ${y1} A ${rr} ${rr} 0 0 1 ${x2} ${y2}` }
  return <>{Pa(arc(-50, 50, r), DIM)}{Tube(arc(-2, 2, r + 6), C2, 2)}
    {Array.from({ length: 21 }, (_, i) => { const q = -50 + i * 5, b = q % 25 === 0; return Ln(...P(q, r), ...P(q, r - (b ? 12 : 6)), b ? INK : DIM, SW, i) })}
    {[-50, -25, 0, 25, 50].map((q) => { const [x, y] = P(q, r - 24); return tx(x, y + 3, q > 0 ? `+${q}` : String(q), { a: "middle", size: 10, fill: q === 0 ? INK : undefined, k: q }) })}
    {Ci(...P(-55, r - 8), 2.5, DIM, SW, DIM)}
    {Ln(...P(p.v, r - from), ...P(p.v, r + 2), needleCol(p))}{Ci(...P(p.v, r - from), 3, needleCol(p), SW, BLACK)}</>
}
function lineTuner(p: Pluck, x0: number, x1: number, y: number) {
  const X = (q: number) => x0 + ((clamp(q, -54, 54) + 50) / 100) * (x1 - x0)
  return <>{Ln(x0, y, x1, y, DIM)}{Tube(`M ${X(-2)} ${y + 7} H ${X(2)}`, C2, 2)}
    {Array.from({ length: 21 }, (_, i) => { const q = -50 + i * 5, b = q % 25 === 0; return Ln(X(q), y, X(q), y - (b ? 12 : 6), b ? INK : DIM, SW, i) })}
    {Ci(X(-55), y - 4, 2.5, DIM, SW, DIM)}{Ln(X(p.v), y - 30, X(p.v), y + 2, needleCol(p))}{Ci(X(p.v), y - 30, 3, needleCol(p), SW, BLACK)}
    {thin(x0 - 10, y - 2, "♭", 16, { a: "end", fill: DIM })}{thin(x1 + 8, y - 2, "♯", 16, { fill: DIM })}</>
}
const tuner: Layouts = {
  wide: ({ t }) => { const p = pluck(t); return <>{arcTuner(p, 200, 272, 232, 0.6, 112)}{thin(50, 100, "♭", 20, { a: "middle", fill: DIM })}{thin(350, 100, "♯", 20, { a: "middle", fill: DIM })}
    {thin(24, 180, p.note, 46, { fill: p.sig ? INK : DIM })}{tx(386, 162, "440 HZ", { a: "end" })}{tx(386, 180, status(p), { a: "end", fill: p.ok ? C2 : INK, size: 12 })}</> },
  portrait: ({ t }) => { const p = pluck(t); return <>{arcTuner(p, 100, 210, 168, 0.55, 76)}{thin(16, 84, "♭", 18, { fill: DIM })}{thin(184, 84, "♯", 18, { a: "end", fill: DIM })}
    {thin(100, 250, p.note, 46, { a: "middle", fill: p.sig ? INK : DIM })}{tx(100, 280, status(p), { a: "middle", fill: p.ok ? C2 : INK, size: 12 })}{tx(100, 24, "440 HZ", { a: "middle" })}</> },
  strip: ({ t }) => { const p = pluck(t); return <>{lineTuner(p, 140, 316, 66)}{thin(14, 72, p.note, 44, { fill: p.sig ? INK : DIM })}{tx(386, 40, status(p), { a: "end", fill: p.ok ? C2 : INK, size: 12 })}{tx(386, 72, "440 HZ", { a: "end" })}</> },
  chip: ({ t }) => { const p = pluck(t); return <>{lineTuner(p, 104, 176, 76)}{thin(10, 76, p.note, 36, { fill: p.sig ? INK : DIM })}{tx(190, 24, status(p), { a: "end", fill: p.ok ? C2 : INK })}</> },
}

/* ======================= solar: the moon's phase ======================= */
const phasePath = (cx: number, cy: number, r: number, p: number) => { const rx = r * Math.abs(Math.cos(TAU * p)), wax = p < 0.5, cr = p < 0.25 || p > 0.75; return `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${wax ? 1 : 0} ${cx} ${cy + r} A ${rx} ${r} 0 0 ${wax ? (cr ? 0 : 1) : cr ? 1 : 0} ${cx} ${cy - r} Z` }
const PHASES = ["NEW", "WAXING CRESCENT", "FIRST QUARTER", "WAXING GIBBOUS", "FULL", "WANING GIBBOUS", "LAST QUARTER", "WANING CRESCENT"]
type Anchor = "start" | "middle" | "end"
type MoonOpts = { cx: number; cy: number; r: number; row?: [number, number, number]; pct?: [number, number, number, Anchor]; name?: [number, number, Anchor]; day?: [number, number]; tide?: [number, number, number] }
function moon({ t, id }: Ctx, o: MoonOpts) {
  const p = (t / 30 + 0.3) % 1, { cx, cy, r } = o, s = r / 76, lit = phasePath(cx, cy, r, p), illum = Math.round(((1 - Math.cos(TAU * p)) / 2) * 100), full = clamp((illum - 95) / 5), idx = Math.round(p * 8) % 8
  /* Drawn as an engraving: tone by hatching, no outlines inside the disc. The highlands are close, bright hatching;
     the seas (laid out roughly as the near side) are sparse, dim hatching; three small craters are rims with their
     shadowed inner edge. At full, a ring of fine rays. */
  const smooth = (pts: readonly (readonly [number, number])[]) => { const P = pts.map(([x, y]) => [cx + x * s, cy + y * s]), mid = (a: number[], b: number[]) => `${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`
    return `M ${mid(P[P.length - 1], P[0])} ` + P.map((p, k) => `Q ${p[0]} ${p[1]} ${mid(p, P[(k + 1) % P.length])}`).join(" ") + " Z" }
  const seas = [
    [[-40, -22], [-36, -36], [-24, -44], [-10, -42], [-4, -32], [-10, -24], [-6, -16], [-16, -12], [-28, -14], [-36, -12]],
    [[6, -36], [16, -40], [24, -34], [22, -26], [30, -22], [38, -14], [40, -2], [32, 8], [22, 6], [16, -4], [12, -14], [4, -22]],
    [[-64, -16], [-54, -22], [-46, -14], [-44, -2], [-38, 6], [-40, 18], [-46, 30], [-54, 36], [-58, 24], [-62, 10], [-66, -2]],
    [[-26, 22], [-16, 16], [-6, 20], [4, 18], [6, 28], [-2, 38], [-12, 36], [-22, 34]],
    [[36, 12], [44, 6], [52, 10], [54, 22], [48, 30], [40, 26]],
  ] as const
  const craters = [[-26, 6, 5.5], [-6, 54, 5.5], [24, -52, 4]] as const, seaD = seas.map(smooth).join(" ")
  const hatch = Math.max(2.8, 3.5 * s)
  return <><defs><clipPath id={`${id}m`}><path d={lit} /></clipPath></defs>
    {full > 0 && Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * TAU, l = (i % 2 ? 6 : 11) * Math.max(s, 0.6); return Ln(...pol(cx, cy, r + 6 * s, a), ...pol(cx, cy, r + 6 * s + l * full, a), INK, 1, `s${i}`, full) })}
    {Ci(cx, cy, r, DIM, 1)}
    <mask id={`${id}hl`}><rect x={cx - r} y={cy - r} width={2 * r} height={2 * r} fill="white" /><path d={seaD} fill="black" /></mask><clipPath id={`${id}se`}><path d={seaD} /></clipPath>
    <g clipPath={`url(#${id}m)`}>
      <g mask={`url(#${id}hl)`}>{Array.from({ length: Math.ceil((2 * r) / hatch) + 1 }, (_, i) => Ln(cx - r, cy - r + i * hatch, cx + r, cy - r + i * hatch, INK, 1.1, i))}</g>
      <g clipPath={`url(#${id}se)`}>{Array.from({ length: Math.ceil(r / hatch) + 1 }, (_, i) => Ln(cx - r, cy - r + hatch / 2 + i * hatch * 2, cx + r, cy - r + hatch / 2 + i * hatch * 2, INK, 1, i, 0.45))}</g>
      {craters.map(([x, y, rr], i) => { const X = cx + x * s, Y = cy + y * s, R = Math.max(2.5, rr * s); return <g key={`c${i}`}>{Ci(X, Y, R, INK, 1.1, BLACK)}{Pa(`M ${X - R * 0.62} ${Y - R * 0.2} A ${R * 0.66} ${R * 0.66} 0 0 1 ${X + R * 0.2} ${Y - R * 0.62}`, INK, 1)}</g> })}</g>
    {Pa(lit, INK)}
    {o.row && Array.from({ length: 8 }, (_, i) => { const [x0, y, dx] = o.row!, x = x0 + i * dx, rr = Math.min(8, dx * 0.38); return <g key={i}>{Ci(x, y, rr, DIM, 1)}{i > 0 && Pa(phasePath(x, y, rr, i / 8), i === idx ? C3 : INK, 1, i === idx ? C3 : INK, "f", i === idx ? 1 : 0.6)}{i === idx && Ln(x - rr + 1, y + rr + 7, x + rr - 1, y + rr + 7, C3)}</g> })}
    {o.pct && big(o.pct[0], o.pct[1], `${illum}%`, o.pct[2], { a: o.pct[3] })}
    {o.name && tx(o.name[0], o.name[1], PHASES[idx], { a: o.name[2], fill: full > 0 ? C3 : INK })}
    {o.day && tx(o.day[0], o.day[1], `DAY ${Math.round(p * 29.5)} OF 29`, { size: 10 })}
    {o.tide && (() => { const [x0, x1, y] = o.tide, w = x1 - x0, at = (x: number) => y - 11 * Math.sin(((x - x0) / w) * Math.PI * 4 + t * 0.6), pts: string[] = []; for (let x = x0; x <= x1; x += 3) pts.push(`${x},${at(x)}`); const mx = x0 + ((t * 8) % w)
      return <><polyline points={pts.join(" ")} style={st(DIM)} />{Ci(mx, at(mx), 4, C1, SW, C1)}{tx(x0, y + 26, "TIDE", { size: 10 })}{tx(x1, y + 26, "HIGH 06:12", { a: "end", size: 10 })}</> })()}</>
}
const solar: Layouts = {
  wide: (c) => moon(c, { cx: 96, cy: 100, r: 76, row: [222, 34, 22], pct: [386, 102, 34, "end"], name: [214, 124, "start"], day: [214, 140], tide: [214, 386, 166] }),
  portrait: (c) => moon(c, { cx: 100, cy: 98, r: 72, row: [23, 204, 22], pct: [100, 254, 30, "middle"], name: [100, 278, "middle"] }),
  strip: (c) => moon(c, { cx: 52, cy: 50, r: 40, row: [124, 34, 22], name: [116, 76, "start"], pct: [386, 66, 30, "end"] }),
  chip: (c) => moon(c, { cx: 46, cy: 50, r: 38, pct: [192, 56, 26, "end"], name: [192, 80, "end"] }),
}

/* ======================= scope: a harmonograph ======================= */
type HarmOpts = { beam: [number, number, number]; pivots: number[]; len: number; bob: number; paper: [number, number, number]; status?: [number, number] }
function harmonograph({ t }: Ctx, o: HarmOpts) {
  const P = 26, tc = t % P, winding = tc < 2.2, s = Math.max(0, tc - 2.2) * 1.5
  const Am = (q: number) => Math.exp(-0.028 * q), X = (q: number) => Am(q) * Math.cos(q), Y = (q: number) => Am(q) * Math.cos(1.503 * q + 0.6)
  const e = ease(tc / 2.2), x = winding ? X(0) * e : X(s), y = winding ? Y(0) * e : Y(s)
  const [bx0, bx1, by] = o.beam, cols = [C2, C1], labs = ["X", "Y"], [px0, py0, ps] = o.paper, pcx = px0 + ps / 2, pcy = py0 + ps / 2, amp = ps * 0.43, br = o.bob, sw = 0.42
  const bobs = [x, y].map((v, i) => { const a = v * sw, px = o.pivots[i]; return { bx: px + Math.sin(a) * o.len, by: by + Math.cos(a) * o.len, px } })
  const pen = [pcx + amp * x, pcy + amp * y], trace: string[] = []; if (!winding) for (let q = 0; q <= s; q += 0.05) trace.push(`${pcx + amp * X(q)},${pcy + amp * Y(q)}`)
  return <>{Rr(px0, py0, ps, ps, 4, DIM, "none", 1)}
    {trace.length > 1 && <polyline points={trace.join(" ")} style={st(C4, 1.1)} />}
    {bobs.map((b, i) => Ln(b.bx, b.by, pen[0], pen[1], DIM, 1, `th${i}`, 1, `${2 * K} ${4 * K}`))}
    {Tube(`M ${bx0} ${by} H ${bx1}`, INK, 4)}
    {o.pivots.map((px, i) => Pa(`M ${px - Math.sin(sw) * o.len} ${by + Math.cos(sw) * o.len} A ${o.len} ${o.len} 0 0 0 ${px + Math.sin(sw) * o.len} ${by + Math.cos(sw) * o.len}`, DIM, 1, "none", `arc${i}`, 1, `${2 * K} ${4 * K}`))}
    {bobs.map((b, i) => <g key={i}>{Tube(`M ${b.px} ${by} L ${b.bx} ${b.by - br}`, DIM, 1.5)}{Ci(b.px, by, 3, INK, SW, BLACK)}
      {Ci(b.bx, b.by, br, cols[i], SW, BLACK)}{Pa(`M ${b.bx - br * 0.67} ${b.by - br * 0.22} A ${br * 0.67} ${br * 0.67} 0 0 1 ${b.bx - br * 0.22} ${b.by - br * 0.67}`, cols[i])}{br >= 14 && tx(b.bx + 1, b.by + 4, labs[i], { a: "middle", size: 10, fill: cols[i] })}</g>)}
    {Ci(pen[0], pen[1], 6, C3)}{Ci(pen[0], pen[1], 2, C3, SW, C3)}
    {o.status && tx(o.status[0], o.status[1], winding ? "WINDING" : tc < 3.4 ? "RELEASE" : `SWING ${Math.round(Am(s) * 100)}%`, { a: "middle", fill: winding || tc < 3.4 ? C3 : INK })}</>
}
const scope: Layouts = {
  wide: (c) => <>{harmonograph(c, { beam: [18, 190, 18], pivots: [62, 146], len: 118, bob: 18, paper: [214, 14, 172], status: [104, 188] })}{tx(380, 180, "2 : 3", { a: "end" })}</>,
  portrait: (c) => harmonograph(c, { beam: [18, 182, 14], pivots: [62, 138], len: 84, bob: 15, paper: [22, 130, 156] }),
  strip: (c) => harmonograph(c, { beam: [16, 180, 9], pivots: [58, 134], len: 64, bob: 12, paper: [302, 6, 88], status: [240, 56] }),
  chip: (c) => harmonograph(c, { beam: [8, 96, 8], pivots: [30, 72], len: 66, bob: 10, paper: [108, 6, 88] }),
}

/* ======================= radar: approach ======================= */
type AppOpts = { cx: number; cy: number; xk: number; yk: number; rings: [number, number]; rwy: number; tags: boolean; W: number; text?: [number, number] }
const TRAFFIC = [["IN204", "FL120", 54, 0.2], ["IN391", "FL080", 92, -0.13], ["IN017", "FL240", 120, 0.09], ["IN552", "FL060", 74, 0.24]] as const
function approach({ t }: Ctx, o: AppOpts) {
  const { cx, cy, xk, yk } = o, cs = Math.min(1, Math.max(0.6, o.rwy))
  return <>{[36, 72, 108].map((r) => <ellipse key={r} cx={cx} cy={cy} rx={r * o.rings[0]} ry={r * o.rings[1]} style={st(FAINT, 1)} />)}
    <g transform={`translate(${cx} ${cy}) rotate(-30) scale(${o.rwy})`}>{sub(o.rwy, () => <>
      {Ln(46, 0, 120, -9, DIM, 1, "l1", 1, `${3 * K} ${5 * K}`)}{Ln(46, 0, 120, 9, DIM, 1, "l2", 1, `${3 * K} ${5 * K}`)}
      {Rr(-46, -5, 92, 10, 2, INK, BLACK)}{Ln(-36, 0, 36, 0, DIM, 1, "cl", 1, `${5 * K} ${4 * K}`)}
      {[-1, 1].map((sg) => [-3, 0, 3].map((d) => Ln(sg * 42, d, sg * 39, d, INK, 1, `${sg}${d}`)))}</>)}</g>
    {TRAFFIC.map(([call, fl, r, sp], i) => {
      const th = t * sp + i * 1.6, x = cx + r * xk * Math.cos(th), y = cy + r * yk * Math.sin(th), dir = Math.sign(sp)
      let vx = -r * xk * Math.sin(th) * dir, vy = r * yk * Math.cos(th) * dir; const vl = Math.hypot(vx, vy) || 1; vx /= vl; vy /= vl
      const ol = Math.hypot(x - cx, y - cy) || 1, ox = (x - cx) / ol, oy = (y - cy) / ol, right = ox >= 0 ? x + 70 < o.W : x - 70 < 0, tx0 = x + (right ? 1 : -1) * Math.max(8, Math.abs(ox) * 22), ty = y + oy * 16
      return <g key={call}>{[1, 2, 3, 4].map((b) => { const tb = th - b * 0.07 * dir; return Ci(cx + r * xk * Math.cos(tb), cy + r * yk * Math.sin(tb), 1.2 * cs, DIM, 1, DIM, b, 1 - b * 0.2) })}
        {Ln(x, y, x + vx * 16 * cs, y + vy * 16 * cs, COL[i], 1)}
        {shrink(cs, x, y, () => <path d="M 7 0 L -5 -5 L -2 0 L -5 5 Z" transform={`rotate(${Math.atan2(vy, vx) * R2D})`} style={st(COL[i], SW, BLACK)} />)}
        {o.tags && <>{Ln(x + ox * 6, y + oy * 6, tx0 - (right ? 2 : -2), ty - 3, DIM, 1)}{tx(tx0, ty - 5, call, { a: right ? "start" : "end", size: 10, fill: COL[i] })}{tx(tx0, ty + 7, fl, { a: right ? "start" : "end", size: 10, fill: INK })}</>}</g>
    })}
    {o.text && <>{tx(14, o.text[0], "APPROACH")}{tx(o.W - 14, o.text[0], "4 TRAFFIC", { a: "end", fill: INK })}{tx(14, o.text[1], "QNH 1013", { size: 10 })}{tx(o.W - 14, o.text[1], "RWY 30", { a: "end", size: 10 })}</>}</>
}
const radar: Layouts = {
  wide: (c) => approach(c, { cx: 200, cy: 104, xk: 1, yk: 0.6, rings: [1, 1], rwy: 1, tags: true, W: 400, text: [24, 192] }),
  portrait: (c) => approach(c, { cx: 100, cy: 152, xk: 0.62, yk: 0.95, rings: [0.62, 0.95], rwy: 0.75, tags: true, W: 200, text: [24, 292] }),
  strip: (c) => approach(c, { cx: 200, cy: 50, xk: 1.4, yk: 0.33, rings: [1.4, 0.33], rwy: 0.7, tags: true, W: 400 }),
  chip: (c) => approach(c, { cx: 100, cy: 50, xk: 0.74, yk: 0.34, rings: [0.74, 0.34], rwy: 0.5, tags: false, W: 200 }),
}

/* ======================= terrain: a contour map ======================= */
function contours({ t }: Ctx, W: number, H: number, full: boolean) {
  const sx = W / 400, sy = H / 200, sr = Math.sqrt(sx * sy)
  const hills = [[(110 + 20 * Math.sin(t * 0.15)) * sx, 96 * sy, 70 * sr, 1], [282 * sx, (112 + 12 * Math.sin(t * 0.2)) * sy, 80 * sr, 0.85], [(205 + 15 * Math.cos(t * 0.12)) * sx, 42 * sy, 46 * sr, 0.6], [342 * sx, 40 * sy, 36 * sr, 0.5]]
  const f = (x: number, y: number) => hills.reduce((s, [hx, hy, r, a]) => s + a * Math.exp(-((x - hx) ** 2 + (y - hy) ** 2) / (r * r)), 0)
  const S = 5, nx = Math.ceil(W / S), ny = Math.ceil(H / S), g: number[][] = []
  for (let j = 0; j <= ny; j++) { g.push([]); for (let i = 0; i <= nx; i++) g[j].push(f(i * S, j * S)) }
  const levels = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], targets: Record<number, number> = { 2: 0.18 * W, 5: 0.75 * W, 8: 0.3 * W }
  const labels: { x: number; y: number; v: number }[] = []
  const paths = levels.map((lv, li) => { let d = "", best: { x: number; y: number; dd: number } | null = null
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = g[j][i], b = g[j][i + 1], c = g[j + 1][i + 1], e = g[j + 1][i], x = i * S, y = j * S, pts: number[][] = [], lp = (p: number, q: number) => (lv - p) / (q - p)
      if (a > lv !== b > lv) pts.push([x + S * lp(a, b), y])
      if (b > lv !== c > lv) pts.push([x + S, y + S * lp(b, c)])
      if (e > lv !== c > lv) pts.push([x + S * lp(e, c), y + S])
      if (a > lv !== e > lv) pts.push([x, y + S * lp(a, e)])
      for (let q = 0; q + 1 < pts.length; q += 2) { d += `M ${pts[q][0].toFixed(1)} ${pts[q][1].toFixed(1)} L ${pts[q + 1][0].toFixed(1)} ${pts[q + 1][1].toFixed(1)} `
        if (full && li in targets && y > 0.15 * H && y < 0.85 * H) { const mx = (pts[q][0] + pts[q + 1][0]) / 2, my = (pts[q][1] + pts[q + 1][1]) / 2, dd = Math.abs(mx - targets[li]) + Math.abs(my - H / 2) * 0.3; if (!best || dd < best.dd) best = { x: mx, y: my, dd } } }
    }
    if (best) labels.push({ x: best.x, y: best.y, v: Math.round(lv * 1000) })
    return d })
  const col = (li: number) => (li % 3 === 2 ? INK : li < 3 ? C4 : li < 6 ? C1 : C2)
  const route = (u: number) => [(30 + u * 340) * sx, (160 - 90 * Math.sin(u * Math.PI) + 14 * Math.sin(u * 9)) * sy] as const
  const rp: string[] = []; for (let u = 0; u <= 1.001; u += 0.02) rp.push(route(u).join(","))
  const u = (t * 0.05) % 1, [mx, my] = route(u)
  return <>{paths.map((d, i) => <path key={i} d={d} style={st(col(i), i % 3 === 2 ? SW : 1, "none", i % 3 === 2 ? 1 : 0.8)} />)}
    {labels.map((l, i) => <g key={i}><rect x={l.x - 13 * K} y={l.y - 7 * K} width={26 * K} height={13 * K} style={{ fill: BLACK }} />{tx(l.x, l.y + 3.5 * K, String(l.v), { a: "middle", size: 10, fill: INK })}</g>)}
    {full && hills.slice(0, 3).map(([hx, hy], i) => <g key={i}>{Pa(`M ${hx} ${hy - 5} L ${hx + 5} ${hy + 3} L ${hx - 5} ${hy + 3} Z`, INK, SW, BLACK)}{tx(hx + 8, hy + 3, String(Math.round(f(hx, hy) * 1000)), { size: 10 })}</g>)}
    <polyline points={rp.join(" ")} style={{ ...st(C3), strokeDasharray: `${2 * K} ${5 * K}` }} />
    {[0, 0.25, 0.5, 0.75, 1].map((w) => Ci(...route(w), 3, C3, SW, BLACK, w))}{Ci(mx, my, 6, C3)}{Ci(mx, my, 2.5, C3, SW, C3)}
    {full && <>{Rr(8, 9, 76, 22, 2, "none", BLACK, 0)}{tx(14, 24, "SURVEY 7")}
      {Pa(`M ${W - 24} 52 V 30 M ${W - 30} 38 L ${W - 24} 30 L ${W - 18} 38`, INK)}{tx(W - 24, 66, "N", { a: "middle", size: 10, fill: INK })}
      {Rr(8, H - 26, 82, 22, 2, "none", BLACK, 0)}{Ln(14, H - 14, 74, H - 14)}{Ln(14, H - 18, 14, H - 10)}{Ln(44, H - 17, 44, H - 11)}{Ln(74, H - 18, 74, H - 10)}{tx(80, H - 10, "1 KM", { size: 10 })}</>}
    {Rr(W - 122, H - 26, 118, 22, 2, "none", BLACK, 0)}{tx(W - 14, H - 10, `ELEV ${Math.round(f(mx, my) * 1000)} M`, { a: "end", fill: INK })}</>
}
/** The same survey for a short screen: the land's profile along the route, hatched below the line, the surveyor
    walking it, and the height read out. Heights come from the wide map, so the two agree. */
function profile({ t }: Ctx, x0: number, x1: number, top: number, bottom: number, scale: boolean, readout?: [number, number]) {
  const hills = [[110 + 20 * Math.sin(t * 0.15), 96, 70, 1], [282, 112 + 12 * Math.sin(t * 0.2), 80, 0.85], [205 + 15 * Math.cos(t * 0.12), 42, 46, 0.6], [342, 40, 36, 0.5]]
  const f = (x: number, y: number) => hills.reduce((s, [hx, hy, r, a]) => s + a * Math.exp(-((x - hx) ** 2 + (y - hy) ** 2) / (r * r)), 0)
  const route = (u: number) => [30 + u * 340, 160 - 90 * Math.sin(u * Math.PI) + 14 * Math.sin(u * 9)] as const
  const X = (u: number) => x0 + u * (x1 - x0), Y = (e: number) => bottom - (e / 1.2) * (bottom - top), el = (u: number) => f(...route(u))
  const pts: string[] = []; for (let u = 0; u <= 1.0001; u += 0.01) pts.push(`${X(u)},${Y(el(u))}`)
  const hatch: React.ReactNode[] = []; for (let x = x0 + 3; x < x1; x += 5) { const u = (x - x0) / (x1 - x0); hatch.push(Ln(x, Y(el(u)) + 3, x, bottom, DIM, 1, x, 0.7)) }
  const u = (t * 0.05) % 1, mx = X(u), my = Y(el(u))
  return <>{[0.3, 0.6, 0.9].map((e) => <g key={e}>{Ln(x0, Y(e), x1, Y(e), FAINT, 1, `g${e}`, 1, `${2 * K} ${4 * K}`)}{scale && tx(x0 - 4, Y(e) + 3.5, String(e * 1000), { a: "end", size: 10 })}</g>)}
    {hatch}<polyline points={pts.join(" ")} style={st(C1)} />{Ln(x0, bottom, x1, bottom, DIM)}
    {[0, 0.25, 0.5, 0.75, 1].map((w) => Ci(X(w), Y(el(w)), 2.5, C3, SW, BLACK, `w${w}`))}
    {Ln(mx, my, mx, bottom, C3, 1, "drop", 1, `${2 * K} ${3 * K}`)}{Ci(mx, my, 5, C3)}{Ci(mx, my, 2, C3, SW, C3)}
    {readout && <>{tx(readout[0], readout[1] - 30, "ELEV", { a: "end" })}{big(readout[0], readout[1], String(Math.round(el(u) * 1000)), 26, { a: "end", fill: C3 })}{tx(readout[0], readout[1] + 18, "M", { a: "end" })}</>}</>
}
const terrain: Layouts = {
  wide: (c) => contours(c, 400, 200, true),
  portrait: (c) => contours(c, 200, 300, true),
  strip: (c) => <>{profile(c, 48, 300, 12, 88, true, [386, 62])}</>,
  chip: (c) => { const r = profile(c, 12, 188, 30, 90, false); return <>{r}{tx(188, 20, "SURVEY 7", { a: "end", size: 10 })}</> },
}

/* ======================= spell: dowsing ======================= */
const RUNE_COLS = [C1, C2, C3, C4, C1, C2, C3]
const crystal = (x: number, y: number) => <>{Rr(x - 3.5, y - 22, 7, 6, 1.5, INK, BLACK, 1)}{Pa(`M ${x} ${y - 16} L ${x + 11} ${y - 5} L ${x} ${y + 20} L ${x - 11} ${y - 5} Z`, C4, SW, BLACK)}
  {Pa(`M ${x - 11} ${y - 5} H ${x + 11} M ${x - 5} ${y - 5} L ${x} ${y - 16} L ${x + 5} ${y - 5} M ${x - 5} ${y - 5} L ${x} ${y + 20} L ${x + 5} ${y - 5}`, C1, 1)}</>
/** An arch holds a crystal on a chain over a board of seven runes. It circles, slows, and settles on one; that rune and
    its arc of the rim take the arc's colour. */
function board({ t }: Ctx, cx: number, cy: number, R: number, arch: [number, number, number, number], W: number, header: boolean) {
  const n = Math.floor(t / 6), k = (t % 6) / 6, pick = (n * 3) % 7, settled = k > 0.75, lc = RUNE_COLS[pick], rr = R * 0.7
  const runeAng = (i: number) => -Math.PI / 2 + (i / 7) * TAU, runeAt = (i: number) => pol(cx, cy, rr, runeAng(i))
  const posAt = (tt: number) => { const kk = (tt % 6) / 6, nn = Math.floor(tt / 6), [gx, gy] = runeAt((nn * 3) % 7), e = ease(kk / 0.75), ox = cx + Math.cos(tt * 2.6) * R * 0.6, oy = cy + Math.sin(tt * 2.6) * R * 0.45; return [ox + (gx - ox) * e, oy + (gy - oy) * e - 46] as const }
  const [x, y] = posAt(t), arcD = (a0: number, a1: number, r: number) => `M ${pol(cx, cy, r, a0).join(" ")} A ${r} ${r} 0 0 1 ${pol(cx, cy, r, a1).join(" ")}`
  const [aw, ay0, ah, foot] = arch
  return <>
    {Tube(`M ${cx - aw} ${foot} V ${ay0 + ah} A ${aw} ${ah} 0 0 1 ${cx + aw} ${ay0 + ah} V ${foot}`, INK, 3)}{Tube(`M ${cx - aw - 14} ${foot} H ${cx - aw + 14} M ${cx + aw - 14} ${foot} H ${cx + aw + 14}`, INK, 3)}{Ci(cx, ay0 - 8, 5, C3)}{Ci(cx, ay0, 3, INK, SW, BLACK)}
    {Array.from({ length: 7 }, (_, i) => { const a = runeAng(i) - Math.PI / 7 + 0.05, b = runeAng(i) + Math.PI / 7 - 0.05, on = settled && i === pick; return <g key={`a${i}`}>{Pa(arcD(a, b, R), RUNE_COLS[i], on ? 4 : SW)}{Pa(arcD(a, b, R - 7), RUNE_COLS[i], 1, "none", "in", 0.5)}</g> })}
    {Ci(cx, cy, R * 0.4, DIM, 1)}
    {RUNES.map((_, i) => { const [rx, ry] = runeAt(i), lit = settled && i === pick; return <g key={i}>{rune(i, rx - 5, ry - 10, 5, lit ? lc : INK, i)}{lit && burst(rx, ry, 16 + (k - 0.75) * 40, 8, lc, 1 - (k - 0.75) * 4)}</g> })}
    <polygon points={Array.from({ length: 8 }, (_, j) => pol(cx, cy, R * 0.27, -Math.PI / 2 + ((j * 3) % 7) * (TAU / 7)).join(",")).join(" ")} style={st(settled ? lc : DIM, 1)} />
    <ellipse cx={x} cy={y + 50} rx={9} ry={3} style={st(DIM, 1)} />
    {Array.from({ length: 8 }, (_, j) => { const [tx2, ty2] = posAt(t - (j + 1) * 0.07); return Ci(tx2, ty2 + 50, 1.2, C1, 1, "none", `t${j}`, 0.7 - j * 0.08) })}
    {Ln(cx, ay0 + 3, x, y - 17, INK, 1, "ch", 0.8, `${K} ${3 * K}`)}{crystal(x, y)}
    {header && <>{tx(14, 24, "ASK THE STONE")}{tx(W - 14, 24, settled ? `RUNE ${pick + 1}` : "SEEKING", { a: "end", fill: settled ? lc : DIM })}</>}</>
}
/** The same, over a row of runes, for a short screen: the crystal swings along it and settles on one. */
function runeRow({ t }: Ctx, ids: number[], x0: number, dx: number, ry: number, pivot: [number, number], hang: number, label?: [number, number]) {
  const m = ids.length, n = Math.floor(t / 6), k = (t % 6) / 6, pick = (n * 3) % m, settled = k > 0.75, lc = RUNE_COLS[ids[pick]], mid = x0 + (dx * (m - 1)) / 2
  const posAt = (tt: number) => { const kk = (tt % 6) / 6, nn = Math.floor(tt / 6), gx = x0 + ((nn * 3) % m) * dx, e = ease(kk / 0.75), ox = mid + Math.sin(tt * 2.2) * dx * (m - 1) * 0.5; return ox + (gx - ox) * e }
  const x = posAt(t), y = hang + 2 * Math.cos(t * 4.4) * (1 - ease(k / 0.75))
  return <>{ids.map((id, i) => { const rx = x0 + i * dx, lit = settled && i === pick; return <g key={i}>{rune(id, rx - 5, ry - 10, 5, lit ? lc : INK)}{Ln(rx - 9, ry + 18, rx + 9, ry + 18, RUNE_COLS[id], lit ? 4 : SW)}{lit && burst(rx, ry, 16 + (k - 0.75) * 40, 8, lc, 1 - (k - 0.75) * 4)}</g> })}
    {Ci(pivot[0], pivot[1] - 4, 4, C3)}{Ln(pivot[0], pivot[1], x, y - 17, INK, 1, "ch", 0.8, `${K} ${3 * K}`)}{crystal(x, y)}
    {label && tx(label[0], label[1], settled ? `RUNE ${ids[pick] + 1}` : "SEEKING", { a: "end", fill: settled ? lc : DIM })}</>
}
const spell: Layouts = {
  wide: (c) => board(c, 200, 124, 66, [104, 14, 58, 194], 400, true),
  portrait: (c) => board(c, 100, 190, 64, [80, 70, 54, 290], 200, false),
  strip: (c) => runeRow(c, [0, 1, 2, 3, 4, 5, 6], 56, 48, 72, [200, 6], 36, [386, 22]),
  chip: (c) => runeRow(c, [0, 2, 4, 6], 34, 44, 70, [100, 6], 34),
}

/* ======================= potion: a shelf of bottles ======================= */
/** The main bottle: an apothecary bottle standing at (cx, 178), corked, labelled, with a tag on a string. */
function bottle(t: number, id: string, cx: number) {
  const k = (t % 6) / 6, pop = k < 0.1 ? ease(k / 0.1) : 1 - ease((k - 0.1) / 0.45), lift = pop * 20, surf = 104, bw = 46, sw = Math.sin(t * 1.3) * 7
  const wave: string[] = []; for (let x = cx - bw; x <= cx + bw; x += 4) wave.push(`${x},${surf + 2.5 * Math.sin(x * 0.09 + t * 2.5)}`)
  const body = `M ${cx - 11} 50 V 60 Q ${cx - 11} 70 ${cx - 26} 74 Q ${cx - bw} 80 ${cx - bw} 100 V 166 Q ${cx - bw} 178 ${cx - 34} 178 H ${cx + 34} Q ${cx + bw} 178 ${cx + bw} 166 V 100 Q ${cx + bw} 80 ${cx + 26} 74 Q ${cx + 11} 70 ${cx + 11} 60 V 50`
  return <><defs><clipPath id={`${id}b`}><path d={body + " Z"} /></clipPath></defs>
    <g clipPath={`url(#${id}b)`}><polygon points={`${cx - bw},180 ${wave.join(" ")} ${cx + bw},180`} style={{ fill: C2, opacity: 0.85 }} />
      {Array.from({ length: 6 }, (_, i) => { const yy = 172 - ((t * (12 + i * 4) + i * 17) % 74); return yy > surf + 4 && Ci(cx + Math.sin(i * 2.3 + yy * 0.08) * 36, yy, 2 + (i % 2), BLACK, SW, "none", i) })}</g>
    {Pa(`M ${cx + 38} 98 V 114`, INK, SW, "none", "hl", 0.8)}{Pa(body)}{Tube(`M ${cx - 14} 49 H ${cx + 14}`, INK, 2)}
    {Rr(cx - 32, 122, 64, 38, 3, INK, BLACK)}{Ln(cx - 26, 128, cx + 26, 128, DIM, 1)}{rune(3, cx - 4, 132, 4, C4)}{Ln(cx - 26, 154, cx + 26, 154, DIM, 1)}
    {pop > 0.25 && Array.from({ length: 4 }, (_, j) => Ci(cx - 4 + j * 3, 50 - ((t * 30 + j * 9) % 26), 1.5, C2, SW, "none", `nb${j}`))}
    <g transform={`translate(0 ${-lift}) rotate(${pop * 16} ${cx} 42)`}>{Rr(cx - 10, 30, 20, 18, 4, C3, BLACK)}{[0, 1, 2].map((i) => Ln(cx - 5 + i * 5, 34, cx - 7 + i * 5, 44, C3, 1, i))}</g>
    {pop > 0.2 && Array.from({ length: 6 }, (_, j) => { const a = -Math.PI / 2 + (j - 2.5) * 0.4, d = 14 + (1 - pop) * 30 + (j % 3) * 4; return sparkle(cx + Math.cos(a) * d, 44 + Math.sin(a) * d, 2 + pop * 2, [C4, INK, C1][j % 3], j) })}
    <g transform={`rotate(${sw} ${cx + 13} 56)`}>{Pa(`M ${cx + 13} 56 Q ${cx + 32} 58 ${cx + 44} 74`, DIM, 1)}{Rr(cx + 36, 72, 34, 22, 3, INK, BLACK)}{Ci(cx + 42, 77, 2, DIM, 1)}{rune(3, cx + 50, 75, 3, C4)}</g></>
}
/** A small bottle standing at (x, base): a tall stoppered one, a square one, or a six-sided one. */
function small(id: string, x: number, base: number, kind: number, c: string, lvl: number) {
  if (kind === 0) return <g key={x}>{Rr(x - 9, base - 30 * lvl - 2, 18, 30 * lvl, 7, "none", c, 0)}{Rr(x - 11, base - 46, 22, 46, 9)}{Rr(x - 5, base - 56, 10, 10, 2)}{Ci(x, base - 60, 4, c, SW, BLACK)}</g>
  if (kind === 1) return <g key={x}>{Rr(x - 15, base - 2 - 22 * lvl, 30, 22 * lvl, 4, "none", c, 0)}{Rr(x - 17, base - 34, 34, 34, 6)}{Rr(x - 6, base - 44, 12, 10, 2)}{Rr(x - 8, base - 50, 16, 6, 2, c, BLACK)}</g>
  const hex = (rr: number) => Array.from({ length: 6 }, (_, j) => pol(x, base - 18, rr, Math.PI / 6 + j * Math.PI / 3).join(",")).join(" ")
  return <g key={x}><defs><clipPath id={`${id}s${x}`}><polygon points={hex(16)} /></clipPath></defs><g clipPath={`url(#${id}s${x})`}><rect x={x - 17} y={base - 34 + 32 * (1 - lvl)} width={34} height={34} style={{ fill: c }} /></g><polygon points={hex(18)} style={st(INK)} />{Rr(x - 4, base - 46, 8, 10, 2)}{Pa(`M ${x - 7} ${base - 48} Q ${x} ${base - 58} ${x + 7} ${base - 48} Z`, c, SW, BLACK)}</g>
}
/** A mortar standing at (x, base), its pestle grinding. */
function mortar(t: number, x: number, base: number) {
  const g = t * 2.4, gx = x + Math.cos(g) * 9, gy = base - 18 + Math.sin(g) * 3
  return <>{Pa(`M ${x - 30} ${base - 32} H ${x + 30} Q ${x + 28} ${base} ${x} ${base} Q ${x - 28} ${base} ${x - 30} ${base - 32} Z`, INK, SW, BLACK)}{Tube(`M ${x - 34} ${base - 32} H ${x + 34}`, INK, 2)}
    {Tube(`M ${gx} ${gy} L ${gx + 26} ${gy - 38}`, C3, 5)}{Array.from({ length: 5 }, (_, j) => Ci(x - 14 + j * 7, base - 26 + (j % 2) * 3, 1.3, C1, SW, C1, `p${j}`))}</>
}
const potion: Layouts = {
  wide: ({ t, id }) => <>{Tube("M 222 92 H 386", INK, 4)}{Pa("M 236 98 L 236 108 L 248 98", DIM)}{Pa("M 372 98 L 372 108 L 360 98", DIM)}
    {small(id, 250, 89, 0, C1, 0.7)}{small(id, 296, 89, 1, C4, 0.5)}{small(id, 352, 89, 2, C3, 0.8)}
    {bottle(t, id, 112)}{mortar(t, 306, 178)}{Tube("M 14 180 H 386", INK, 4)}
    {tx(14, 24, "ELIXIR 03")}{big(14, 196, "60%", 11, { fill: C2 })}{tx(386, 196, "GRINDING · STAR SALT", { a: "end", size: 10 })}</>,
  portrait: ({ t, id }) => <>{Tube("M 14 92 H 186", INK, 4)}{Pa("M 28 98 L 28 108 L 40 98", DIM)}{Pa("M 172 98 L 172 108 L 160 98", DIM)}
    {small(id, 44, 89, 0, C1, 0.7)}{small(id, 100, 89, 1, C4, 0.5)}{small(id, 156, 89, 2, C3, 0.8)}
    <g transform="translate(0 102)">{bottle(t, id, 100)}</g>{Tube("M 14 282 H 186", INK, 4)}{tx(14, 24, "ELIXIR 03")}{big(186, 24, "60%", 11, { a: "end", fill: C2 })}</>,
  strip: ({ t, id }) => <>{shrink(0.5, 70 - 112 * 0.5, 96 - 178 * 0.5, () => bottle(t, id, 112))}
    {small(id, 160, 95, 0, C1, 0.7)}{small(id, 210, 95, 1, C4, 0.5)}{small(id, 262, 95, 2, C3, 0.8)}
    {shrink(0.8, 340 - 306 * 0.8, 95 - 178 * 0.8, () => mortar(t, 306, 178))}{Tube("M 14 97 H 386", INK, 3)}</>,
  chip: ({ t, id }) => <>{shrink(0.5, 60 - 112 * 0.5, 96 - 178 * 0.5, () => bottle(t, id, 112))}
    {small(id, 132, 95, 0, C1, 0.7)}{small(id, 172, 95, 2, C3, 0.8)}{Tube("M 10 97 H 190", INK, 3)}</>,
}

const LAYOUTS: Record<Scene, Layouts> = { transport, browser, levels, sequencer, sampler, tuner, solar, scope, radar, terrain, spell, potion }
/** The moment each scene holds for reduced motion: one that shows what it does. */
const STILL: Record<Scene, number> = { transport: 3, browser: 1, levels: 2, sequencer: 1.3, sampler: 9.45, tuner: 2.2, solar: 6, scope: 16, radar: 5, terrain: 3, spell: 5.4, potion: 0.4 }

/** One scene on a vector screen. */
export function VectorScene({ scene, cols, rows }: { scene: Scene; cols: number; rows: number }) {
  const ref = React.useRef<SVGSVGElement>(null), secs = useSceneTime(ref, 24), id = React.useId().replace(/:/g, ""), W = cols * 100, H = rows * 100, shape = shapeOf(cols, rows)
  const form = shape === "chip" ? "chip" : shape === "strip" ? "strip" : shape === "portrait" ? "portrait" : "wide", [dw, dh] = BOX[form]
  const s = Math.min(W / dw, H / dh), t = REDUCED ? STILL[scene] : secs
  const drawn = sub(s, () => LAYOUTS[scene][form]({ t, id }))
  return (
    <svg ref={ref} className="sk-vec" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={`${SCENE_INFO[scene].name}: ${SCENE_INFO[scene].shows}`}>
      <svg x={(W - dw * s) / 2} y={(H - dh * s) / 2} width={dw * s} height={dh * s} viewBox={`0 0 ${dw} ${dh}`} overflow="visible">{drawn}</svg>
    </svg>
  )
}
