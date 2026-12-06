"use client"
/* Display scenes on the glass face: a TFT colour screen, black widget cards over the Edge backdrop, as a modern
   device lays out its home screen. Each scene is a hero card with a live drawing, a title printed on the glass, and stat
   cards. The cards reflow for the screen's shape (a chip gets the hero alone; a strip the hero, title and one stat; a
   wide screen a hero beside a column; a tall one the hero above), and every card is drawn at the size it gets, so
   nothing is cropped or shrunk. Nothing moves for reduced motion: each scene holds a chosen moment. */
import * as React from "react"
import { SCENE_INFO, shapeOf, useSceneTime, PATCHES, level, DRUMS, BREAK, RUNES, REDUCED, type Scene } from "@/components/synthkit/display-scenes"

const INK = "var(--sk-glass-ink)", ACC = "var(--sk-glass-accent)", SOFT = "var(--sk-glass-soft)", HOT = "var(--sk-vector-3)", OK = "var(--sk-vector-2)", WARM = "var(--sk-tangerine)"
const TAU = Math.PI * 2
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))
const pad = (n: number, w: number) => String(n).padStart(w, "0")
const pol = (cx: number, cy: number, r: number, a: number) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const
const st = (stroke: string, w = 2, fill = "none", op?: number): React.CSSProperties => ({ stroke, strokeWidth: w, fill, opacity: op, strokeLinecap: "round", strokeLinejoin: "round" })
const Ln = (d: string, c = INK, w = 2, k?: React.Key, op?: number) => <path key={k} d={d} style={st(c, w, "none", op)} />
/** Numbers in the numerals face. */
const num = (x: number, y: number, t: string, size: number, a: "start" | "middle" | "end" = "start", fill = INK) => <text x={x} y={y} textAnchor={a} fontSize={size} className="sk-gls-big" style={{ fill, letterSpacing: `${-size * 0.12}px` }}>{t}</text>
/** Words in the screen's face. */
const word = (x: number, y: number, t: string, size: number, a: "start" | "middle" | "end" = "start", fill = INK, weight = 500) => <text x={x} y={y} textAnchor={a} fontSize={size} style={{ fill, fontFamily: "var(--sk-font)", fontWeight: weight }}>{t}</text>

type Hero = (t: number, w: number, h: number) => React.ReactNode
/** The screen being drawn, so ids inside a drawing stay unique on a page of screens. */
let CLIP = ""
type Stat = { label: string; value: string; unit?: string; tone?: string }
type GlassDef = { hero: Hero; title: (t: number) => [string, string]; stats: (t: number) => Stat[] }

/* ======================= the twelve ======================= */
function pluck(t: number) {
  const P = 6, n = Math.floor(t / P), tau = t % P, on = 4.6, c0 = [14, -9, 22, -16, 7, -24][n % 6]
  const goal = (q: number) => c0 * Math.exp(-q / 1.1) + 0.8 * Math.sin(q * 5.3) * Math.exp(-q / 2)
  const damp = (q: number) => Math.exp(-6 * q) * (Math.cos(11 * q) + 0.55 * Math.sin(11 * q))
  const sig = tau < on, g = sig ? goal(tau) : 0, v = sig ? goal(tau) + (0 - goal(0)) * damp(tau) * 0 + (goal(tau) - g) : 0
  return { v: sig ? g : 0, g, sig, ok: sig && Math.abs(g) <= 2, note: ["E", "A", "D", "G", "B", "E"][n % 6], oct: ["2", "2", "3", "3", "3", "4"][n % 6], spring: v }
}
const SEQ = [0, 5, 2, 7, 1, 4, 6, 3]
const DEF: Record<Scene, GlassDef> = {
  transport: {
    /* a progress ring round the elapsed time, a play mark turning with it */
    hero: (t, w, h) => { const sec = 134 + t, p = (sec % 210) / 210, r = Math.min(w, h) / 2 - 8, cx = w / 2, cy = h / 2, a = -Math.PI / 2 + p * TAU
      const [x1, y1] = pol(cx, cy, r, -Math.PI / 2), [x2, y2] = pol(cx, cy, r, a)
      return <><circle cx={cx} cy={cy} r={r} style={st(SOFT, Math.max(4, r * 0.09), "none", 0.5)} /><path d={`M ${x1} ${y1} A ${r} ${r} 0 ${p > 0.5 ? 1 : 0} 1 ${x2} ${y2}`} style={st(ACC, Math.max(4, r * 0.09))} /><circle cx={x2} cy={y2} r={Math.max(3, r * 0.07)} style={{ fill: INK }} />
        {num(cx, cy + r * 0.12, `${Math.floor(sec / 60)}:${pad(Math.floor(sec % 60), 2)}`, r * 0.42, "middle")}{r > 40 && word(cx, cy + r * 0.42, "elapsed", r * 0.14, "middle", SOFT)}</> },
    title: () => ["Now playing", "Low Tide"],
    stats: (t) => [{ label: "Bar", value: `${Math.floor(t / 2) + 34}.${(Math.floor(t * 2) % 4) + 1}` }, { label: "Tempo", value: "124", unit: "bpm" }],
  },
  browser: {
    /* a carousel of patch tiles: the chosen one in front, its neighbours peeking, dots below */
    hero: (t, w, h) => { const n = PATCHES.length, k = t / 2.6, sel = Math.floor(k) % n, s = ease((k % 1) / 0.25), tw = Math.min(w * 0.56, h * 1.4), th = h - 22, cy = 2
      return <>{[-1, 0, 1, 2].map((d) => { const i = (sel + d + n) % n, off = (d - s) * (tw + 10), x = w / 2 - tw / 2 + off, front = Math.abs(d - s) < 0.5
        return <g key={d} opacity={Math.max(0, 1 - Math.abs(d - s) * 0.55)}><rect x={x} y={cy} width={tw} height={th} rx={Math.min(14, th * 0.18)} style={{ fill: front ? ACC : SOFT }} />
          {word(x + 12, cy + th - 12, PATCHES[i], Math.min(th * 0.24, tw / (PATCHES[i].length * 0.55)), "start", "#0d0d0f", 600)}{num(x + 12, cy + Math.min(th * 0.32, 22), pad(i + 1, 2), Math.min(th * 0.22, 16), "start", "#0d0d0f")}</g> })}
        {Array.from({ length: n }, (_, i) => <circle key={i} cx={w / 2 + (i - (n - 1) / 2) * 9} cy={h - 8} r={i === sel ? 3 : 2} style={{ fill: i === sel ? INK : SOFT }} />)}</> },
    title: (t) => ["Bank 02", PATCHES[Math.floor(t / 2.6) % PATCHES.length]],
    stats: (t) => [{ label: "Patch", value: `${(Math.floor(t / 2.6) % PATCHES.length) + 1}/${PATCHES.length}` }, { label: "Voices", value: "8" }],
  },
  levels: {
    /* two pill meters, warming toward the top, with held peaks */
    hero: (t, w, h) => { const f = t * 9, v = [level(0.62, f, 0), level(0.58, f, 1)], pk = [0, 1].map((i) => Math.max(...[0, 1, 2, 3, 4].map((q) => level([0.62, 0.58][i], f - q, i)))), vert = h > w * 0.7
      return <>{[0, 1].map((i) => { if (vert) { const bw = Math.min(30, w * 0.22), x = w / 2 + (i ? 8 : -8 - bw), H = h - 22, fh = H * v[i]
          return <g key={i}><rect x={x} y={4} width={bw} height={H} rx={bw / 2} style={{ fill: SOFT, opacity: 0.35 }} /><rect x={x} y={4 + H - fh} width={bw} height={fh} rx={bw / 2} style={{ fill: v[i] > 0.86 ? HOT : ACC }} />
            <rect x={x + 3} y={4 + H - H * pk[i]} width={bw - 6} height={3} rx={1.5} style={{ fill: INK }} />{word(x + bw / 2, h - 3, i ? "R" : "L", 11, "middle", SOFT, 600)}</g> }
        const bh = Math.min(24, (h - 16) / 2 - 6), y = h / 2 + (i ? 4 : -4 - bh), W2 = w - 22, fw = W2 * v[i]
        return <g key={i}>{word(4, y + bh * 0.72, i ? "R" : "L", 11, "start", SOFT, 600)}<rect x={20} y={y} width={W2} height={bh} rx={bh / 2} style={{ fill: SOFT, opacity: 0.35 }} /><rect x={20} y={y} width={fw} height={bh} rx={bh / 2} style={{ fill: v[i] > 0.86 ? HOT : ACC }} /><rect x={20 + W2 * pk[i] - 3} y={y + 3} width={3} height={bh - 6} rx={1.5} style={{ fill: INK }} /></g> })}</> },
    title: () => ["Output", "Master"],
    stats: (t) => { const f = t * 9; return [0, 1].map((i) => ({ label: i ? "Right" : "Left", value: (20 * Math.log10(Math.max(0.05, level([0.62, 0.58][i], f, i)) / 0.89)).toFixed(1), unit: "dB" })) },
  },
  sequencer: {
    /* sixteen pads in rows that fit, the hits lit, a ring round the playing step */
    hero: (t, w, h) => { const step = Math.floor(t * 4) % 16, [, steps] = DRUMS[0], hat = DRUMS[2][1], cols = w / h > 3 ? 16 : w / h > 1.2 ? 8 : 4, rows = 16 / cols, d = Math.min((w - 8) / cols, (h - 8) / rows), r = d * 0.36
      return <>{Array.from({ length: 16 }, (_, i) => { const cx = (w - cols * d) / 2 + (i % cols + 0.5) * d, cy = (h - rows * d) / 2 + (Math.floor(i / cols) + 0.5) * d, on = steps[i], hh = hat[i]
        return <g key={i}><circle cx={cx} cy={cy} r={r} style={{ fill: on ? ACC : hh ? SOFT : "#26262b" }} />{i === step && <circle cx={cx} cy={cy} r={r + Math.max(3, d * 0.08)} style={st(INK, 2)} />}</g> })}</> },
    title: () => ["Pattern A", "Kick + hat"],
    stats: (t) => [{ label: "Step", value: pad((Math.floor(t * 4) % 16) + 1, 2) }, { label: "Tempo", value: "124", unit: "bpm" }],
  },
  sampler: {
    /* the break as a filled waveform, the slice playing in full colour between its handles, a playhead through it */
    hero: (t, w, h) => { const f = t * 1.1, s = SEQ[Math.floor(f) % 8], prog = f % 1, n = Math.max(24, Math.floor(w / 3)), mid = h / 2, a = h / 2 - 6
      const pts = Array.from({ length: n }, (_, i) => Math.abs(BREAK[Math.floor((i / n) * BREAK.length)] ?? 0)), area = (from: number, to: number) => { const top: string[] = [], bot: string[] = []; for (let i = from; i <= to && i < n; i++) { const x = (i / (n - 1)) * w; top.push(`${x},${mid - pts[i] * a}`); bot.unshift(`${x},${mid + pts[i] * a}`) } return [...top, ...bot].join(" ") }
      const a0 = Math.floor((s / 8) * n), a1 = Math.floor(((s + 1) / 8) * n), x0 = (a0 / (n - 1)) * w, x1 = (a1 / (n - 1)) * w, px = x0 + (x1 - x0) * prog
      return <><polygon points={area(0, n - 1)} style={{ fill: SOFT, opacity: 0.55 }} /><polygon points={area(a0, a1)} style={{ fill: ACC }} />
        {[x0, x1].map((x, i) => <g key={i}>{Ln(`M ${x} 2 V ${h - 2}`, INK, 1.5)}<rect x={x - 3.5} y={h - 12} width={7} height={10} rx={3} style={{ fill: INK }} /></g>)}{Ln(`M ${px} 6 V ${h - 6}`, HOT, 2)}</> },
    title: () => ["Sampler", "Break 03"],
    stats: (t) => [{ label: "Slice", value: `${SEQ[Math.floor(t * 1.1) % 8] + 1}/8` }, { label: "Length", value: "1.92", unit: "s" }],
  },
  tuner: {
    /* the note large, a cents slider under it; the knob turns green when it is in tune */
    hero: (t, w, h) => { const p = pluck(t), cx = w / 2, ty = h * 0.78, tw = w - 24, kx = cx + Math.max(-1, Math.min(1, p.g / 50)) * tw / 2, col = !p.sig ? SOFT : p.ok ? OK : WARM, ns = Math.min(h * 0.55, w * 0.32)
      return <>{word(cx - ns * 0.1, h * 0.55, p.note, ns, "middle", p.sig ? INK : SOFT, 600)}{word(cx + ns * 0.32, h * 0.55, p.oct, ns * 0.4, "start", SOFT, 500)}
        <rect x={12} y={ty - 3} width={tw} height={6} rx={3} style={{ fill: SOFT, opacity: 0.4 }} /><rect x={cx - 1} y={ty - 8} width={2} height={16} rx={1} style={{ fill: INK }} />
        <circle cx={kx} cy={ty} r={Math.max(6, h * 0.07)} style={{ fill: col, stroke: "#0d0d0f", strokeWidth: 2 }} /></> },
    title: (t) => { const p = pluck(t); return ["Tuner", !p.sig ? "Pluck a string" : p.ok ? "In tune" : p.g > 0 ? "Sharp" : "Flat"] },
    stats: (t) => { const p = pluck(t); return [{ label: "Cents", value: p.sig ? `${p.g > 0 ? "+" : ""}${Math.round(p.g)}` : "--", tone: p.ok ? OK : undefined }, { label: "Ref", value: "440", unit: "Hz" }] },
  },
  solar: {
    /* daylight: the sun travelling its arc from sunrise to sunset over the horizon, the part of the day gone shaded */
    hero: (t, w, h) => { const p = (t / 40) % 1, hy = h - 6, rx = w / 2 - 10, ry = Math.min(hy - Math.max(10, h * 0.12), rx * 0.95), cx = w / 2, sx = cx - rx * Math.cos(p * Math.PI), sy = hy - ry * Math.sin(p * Math.PI)
      const done = Array.from({ length: 31 }, (_, i) => { const q = (i / 30) * p; return `${cx - rx * Math.cos(q * Math.PI)},${hy - ry * Math.sin(q * Math.PI)}` }).join(" ")
      return <><path d={`M ${cx - rx} ${hy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${hy}`} style={{ ...st(SOFT, 2), strokeDasharray: "2 6" }} /><polygon points={`${cx - rx},${hy} ${done} ${sx},${hy}`} style={{ fill: ACC, opacity: 0.28 }} />
        <polyline points={done} style={st(ACC, 3)} />{Ln(`M 6 ${hy} H ${w - 6}`, SOFT, 2)}
        {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU, r = Math.max(7, ry * 0.12); return Ln(`M ${pol(sx, sy, r + 3, a).join(" ")} L ${pol(sx, sy, r + 7, a).join(" ")}`, WARM, 2, i) })}<circle cx={sx} cy={sy} r={Math.max(7, ry * 0.12)} style={{ fill: WARM }} /></> },
    title: (t) => { const left = Math.round((1 - ((t / 40) % 1)) * 13.6 * 60); return ["Daylight", `${Math.floor(left / 60)}h ${pad(left % 60, 2)}m left`] },
    stats: () => [{ label: "Sunrise", value: "06:12" }, { label: "Sunset", value: "19:48" }],
  },
  scope: {
    /* a smooth trace over a faint grid, its shape slowly turning */
    hero: (t, w, h) => { const ph = t * 0.6, a = h / 2 - 8, pts: string[] = []; for (let i = 0; i <= 160; i++) { const s = (i / 160) * TAU * 2; pts.push(`${(i / 160) * w},${h / 2 - a * (0.7 * Math.sin(s + ph) + 0.3 * Math.sin(3 * s - ph * 2))}`) }
      return <>{Array.from({ length: 7 }, (_, i) => Ln(`M ${((i + 1) * w) / 8} 4 V ${h - 4}`, SOFT, 1, `v${i}`, 0.35))}{Ln(`M 0 ${h / 2} H ${w}`, SOFT, 1, "m", 0.6)}<polyline points={pts.join(" ")} style={st(ACC, 2.5)} /></> },
    title: () => ["Scope", "Oscillator 1"],
    stats: (t) => [{ label: "Freq", value: "220", unit: "Hz" }, { label: "Phase", value: String(Math.round(((t * 0.6 * 180) / Math.PI) % 360)), unit: "°" }],
  },
  radar: {
    /* nearby: pulses spread from the centre and each device appears as the pulse reaches it */
    hero: (t, w, h) => { const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 6, k = (t % 2.4) / 2.4, devs = [[0.45, 0.6, "Pads"], [0.8, 2.4, "Keys"], [0.66, 4.1, "Drums"], [0.9, 5.3, "Synth"]] as const, names = R > 50
      return <>{[0.33, 0.66, 1].map((q) => <circle key={q} cx={cx} cy={cy} r={R * q} style={st(SOFT, 1.5, "none", 0.5)} />)}{[0, 0.5].map((o) => { const q = (k + o) % 1; return <circle key={o} cx={cx} cy={cy} r={R * q} style={st(ACC, 2.5, "none", 1 - q)} /> })}
        <circle cx={cx} cy={cy} r={6} style={{ fill: INK }} />
        {devs.map(([d, a, nm], i) => { const [x, y] = pol(cx, cy, R * d, a), seen = ((k - d + 1) % 1) < 0.7; return <g key={i} opacity={seen ? 1 : 0.35}><circle cx={x} cy={y} r={5} style={{ fill: seen ? ACC : SOFT }} />{names && word(x + 9, y + 4, nm, 11, "start", INK, 500)}</g> })}</> },
    title: () => ["Nearby", "Scanning"],
    stats: (t) => [{ label: "Found", value: String(1 + (Math.floor(t / 2.4) % 4)) }, { label: "Range", value: "10", unit: "m" }],
  },
  terrain: {
    /* a walk's elevation profile, filled, with the walker's dot moving along it and the summit marked */
    hero: (t, w, h) => { const u = (t * 0.04) % 1, f = (x: number) => 0.35 + 0.25 * Math.sin(x * 5.2) + 0.18 * Math.sin(x * 11 + 1) + 0.1 * Math.sin(x * 23), n = Math.max(30, Math.floor(w / 4)), a = h - 18
      const pts = Array.from({ length: n + 1 }, (_, i) => [(i / n) * w, h - 6 - f(i / n) * a] as const), line = pts.map((p) => p.join(",")).join(" "), done = pts.filter(([x]) => x <= u * w)
      const [mx, my] = [u * w, h - 6 - f(u) * a], top = pts.reduce((b, p) => (p[1] < b[1] ? p : b))
      return <><polygon points={`0,${h - 6} ${line} ${w},${h - 6}`} style={{ fill: SOFT, opacity: 0.35 }} />{done.length > 1 && <polygon points={`0,${h - 6} ${done.map((p) => p.join(",")).join(" ")} ${mx},${h - 6}`} style={{ fill: ACC, opacity: 0.8 }} />}
        <polyline points={line} style={st(INK, 2)} />{Ln(`M ${top[0]} ${top[1] - 4} V ${top[1] - 18}`, INK, 2)}<path d={`M ${top[0]} ${top[1] - 18} l 10 3 l -10 4 z`} style={{ fill: WARM }} />
        {Ln(`M ${mx} ${my} V ${h - 6}`, INK, 1.5, "d", 0.6)}<circle cx={mx} cy={my} r={5} style={{ fill: INK, stroke: "#0d0d0f", strokeWidth: 2 }} /></> },
    title: () => ["Ridge walk", "Day 2"],
    stats: (t) => { const u = (t * 0.04) % 1, f = 0.35 + 0.25 * Math.sin(u * 5.2) + 0.18 * Math.sin(u * 11 + 1) + 0.1 * Math.sin(u * 23); return [{ label: "Elev", value: String(Math.round(600 + f * 1400)), unit: "m" }, { label: "Dist", value: (u * 12.4).toFixed(1), unit: "km" }] },
  },
  spell: {
    /* an unlock pattern on a 3 by 5 grid of dots, traced stroke by stroke into a rune; then it unseals */
    hero: (t, w, h) => { const T = 4, n = Math.floor(t / T), k = (t % T) / T, rn = RUNES[n % RUNES.length], cells: [number, number][] = []
      rn.forEach((row, y) => [...row].forEach((c, x) => { if (c === "1") cells.push([x, y]) }))
      const order = cells.sort((a, b) => a[1] - b[1] || (a[1] % 2 ? b[0] - a[0] : a[0] - b[0])), d = Math.min((w - 12) / 3, (h - 12) / 5), ox = (w - 2 * d) / 2, oy = (h - 4 * d) / 2, P = ([x, y]: [number, number]) => [ox + x * d, oy + y * d] as const
      const drawn = Math.min(order.length, k / 0.7 * order.length), done = k >= 0.72
      return <>{Array.from({ length: 15 }, (_, i) => { const [x, y] = P([i % 3, Math.floor(i / 3)]); return <circle key={i} cx={x} cy={y} r={Math.max(3, d * 0.09)} style={{ fill: SOFT }} /> })}
        {order.slice(0, Math.ceil(drawn)).map((c, i) => { if (!i) return null; const [x1, y1] = P(order[i - 1]), [x2, y2] = P(c), q = Math.min(1, drawn - i + 1); return Ln(`M ${x1} ${y1} L ${x1 + (x2 - x1) * q} ${y1 + (y2 - y1) * q}`, done ? WARM : ACC, Math.max(3, d * 0.12), i) })}
        {order.slice(0, Math.floor(drawn) + 1).map((c, i) => { const [x, y] = P(c); return <circle key={`d${i}`} cx={x} cy={y} r={Math.max(4, d * 0.14)} style={{ fill: done ? WARM : ACC }} /> })}</> },
    title: (t) => [(t % 4) / 4 >= 0.72 ? "Unsealed" : "Draw the rune", `Rune ${(Math.floor(t / 4) % 7) + 1}`],
    stats: (t) => [{ label: "Runes", value: `${(Math.floor(t / 4) % 7) + 1}/7` }, { label: "Mana", value: String(100 - (Math.floor(t / 4) % 7) * 12), unit: "%" }],
  },
  potion: {
    /* brewing, as a smart kettle shows it: a ring filling to temperature round a bottle, bubbles rising inside */
    hero: (t, w, h) => { const p = (t / 12) % 1, r = Math.min(w, h) / 2 - 8, cx = w / 2, cy = h / 2, a = -Math.PI / 2 + p * TAU, [x1, y1] = pol(cx, cy, r, -Math.PI / 2), [x2, y2] = pol(cx, cy, r, a), bw = r * 0.5
      const body = `M ${cx - bw * 0.3} ${cy - r * 0.55} V ${cy - r * 0.38} Q ${cx - bw} ${cy - r * 0.3} ${cx - bw} ${cy} V ${cy + r * 0.38} Q ${cx - bw} ${cy + r * 0.5} ${cx - bw * 0.7} ${cy + r * 0.5} H ${cx + bw * 0.7} Q ${cx + bw} ${cy + r * 0.5} ${cx + bw} ${cy + r * 0.38} V ${cy} Q ${cx + bw} ${cy - r * 0.3} ${cx + bw * 0.3} ${cy - r * 0.38} V ${cy - r * 0.55} Z`
      const lvl = cy + r * 0.5 - r * 0.85 * (0.25 + p * 0.6)
      return <><circle cx={cx} cy={cy} r={r} style={st(SOFT, Math.max(4, r * 0.08), "none", 0.45)} /><path d={`M ${x1} ${y1} A ${r} ${r} 0 ${p > 0.5 ? 1 : 0} 1 ${x2} ${y2}`} style={st(p > 0.85 ? OK : WARM, Math.max(4, r * 0.08))} />
        <clipPath id={`gp${Math.round(w)}x${Math.round(h)}x${Math.round(t * 0)}${CLIP}`}><path d={body} /></clipPath>
        <g clipPath={`url(#gp${Math.round(w)}x${Math.round(h)}x${Math.round(t * 0)}${CLIP})`}><rect x={cx - bw} y={lvl} width={bw * 2} height={r} style={{ fill: OK }} />{Array.from({ length: 4 }, (_, i) => { const by = cy + r * 0.45 - ((t * (14 + i * 5) + i * 9) % (r * 0.6)); return by > lvl && <circle key={i} cx={cx - bw * 0.5 + i * bw * 0.32} cy={by} r={Math.max(1.5, r * 0.04)} style={st("#0d0d0f", 1.5)} /> })}</g>
        <path d={body} style={st(INK, 2)} /><rect x={cx - bw * 0.36} y={cy - r * 0.64} width={bw * 0.72} height={r * 0.1} rx={2} style={{ fill: WARM }} /></> },
    title: () => ["Brewing", "Elixir 03"],
    stats: (t) => { const p = (t / 12) % 1; return [{ label: "Temp", value: String(Math.round(20 + p * 62)), unit: "°" }, p > 0.85 ? { label: "Ready", value: "Now", tone: OK } : { label: "Ready in", value: String(Math.ceil((1 - p) * 12)), unit: "s" }] },
  },
}

/** The moment each scene holds for reduced motion. */
const STILL: Record<Scene, number> = { transport: 30, browser: 1, levels: 2, sequencer: 1.3, sampler: 9.45, tuner: 2.2, solar: 14, scope: 2, radar: 1.6, terrain: 9, spell: 3.5, potion: 7 }

/* ======================= cards, reflowed for the shape ======================= */
const card = (x: number, y: number, w: number, h: number, k?: React.Key) => <rect key={k} x={x} y={y} width={w} height={h} rx={Math.min(18, Math.min(w, h) * 0.2)} className="sk-gls-card" />
function heroCard(def: GlassDef, t: number, x: number, y: number, w: number, h: number, uid: string) {
  const p = Math.max(8, Math.min(14, Math.min(w, h) * 0.08))
  const id = `${uid}h`
  return <g>{card(x, y, w, h)}<clipPath id={id}><rect x={x} y={y} width={w} height={h} rx={Math.min(18, Math.min(w, h) * 0.2)} /></clipPath><g clipPath={`url(#${id})`}><g transform={`translate(${x + p} ${y + p})`}>{def.hero(t, w - 2 * p, h - 2 * p)}</g></g></g>
}
function statCard(s: Stat, x: number, y: number, w: number, h: number, k: React.Key) {
  const label = Math.min(12, h * 0.2), room = h - label - 16, size = Math.min(room, (w - 20) / Math.max(1, (s.value.length + (s.unit ? s.unit.length * 0.45 : 0)) * 0.62))
  return <g key={k}>{card(x, y, w, h)}{word(x + 10, y + 8 + label, s.label, label, "start", ACC, 500)}{num(x + 10, y + h - 9, s.value, size, "start", s.tone ?? INK)}
    {s.unit && word(x + 12 + s.value.length * size * 0.62, y + h - 9, s.unit, size * 0.42, "start", ACC, 500)}</g>
}
const titleOn = (tt: [string, string], x: number, y: number, size: number, a: "start" | "middle" = "start") => <g>{word(x, y, tt[0], size * 0.62, a, "var(--sk-glass-soft)", 400)}{word(x, y + size * 1.05, tt[1], size, a, "var(--sk-glass-deep)", 600)}</g>

/** One scene on a glass screen. */
export function GlassScene({ scene, cols, rows }: { scene: Scene; cols: number; rows: number }) {
  const ref = React.useRef<SVGSVGElement>(null), uid = React.useId().replace(/:/g, ""), secs = useSceneTime(ref, 24), t = REDUCED ? STILL[scene] : secs
  const W = cols * 100, H = rows * 100, shape = shapeOf(cols, rows), def = DEF[scene], stats = def.stats(t), title = def.title(t), g = 12
  let body: React.ReactNode
  CLIP = uid
  if (shape === "chip") body = heroCard(def, t, g, g, W - 2 * g, H - 2 * g, uid)
  else if (shape === "strip") {
    const sw = W >= 340 ? Math.min(110, W * 0.26) : 0, hw = Math.min(W * 0.4, (H - 2 * g) * 2.6), tx = g + hw + 14, room = W - g - sw - (sw ? g : 0) - tx
    const ts = Math.min(20, H * 0.24, room / Math.max(1, title[1].length * 0.55))
    body = <>{heroCard(def, t, g, g, hw, H - 2 * g, uid)}{titleOn(title, tx, H * 0.44, ts)}{sw > 0 && statCard(stats[0], W - g - sw, g, sw, H - 2 * g, "s")}</>
  } else if (shape === "portrait") {
    const sh = Math.min(84, H * 0.26), th = 44, hh = H - 2 * g - sh - th - g, sw = (W - 3 * g) / 2
    body = <>{heroCard(def, t, g, g, W - 2 * g, hh, uid)}{titleOn(title, g + 4, g + hh + 20, 18)}{stats.slice(0, 2).map((s, i) => statCard(s, g + i * (sw + g), H - g - sh, sw, sh, i))}</>
  } else {
    const hw = W * (cols >= 4 ? 0.56 : 0.54), cw = W - hw - 3 * g, th = 50, sh = (H - 3 * g - th - (stats.length - 1) * g) / Math.min(2, stats.length)
    body = <>{heroCard(def, t, g, g, hw, H - 2 * g, uid)}{titleOn(title, hw + 2 * g + 4, g + 20, Math.min(22, cw * 0.14))}
      {stats.slice(0, 2).map((s, i) => statCard(s, hw + 2 * g, g + th + g + i * (sh + g), cw, sh, i))}</>
  }
  return <svg ref={ref} className="sk-gls" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={`${SCENE_INFO[scene].name}: ${SCENE_INFO[scene].shows}`}>{body}</svg>
}
