"use client"
/* Display scenes on the mono face: twelve views of an instrument's screen that we design. Six are
   practical (transport, browser, levels, sequencer, sampler, tuner), six are playful (solar, scope, radar, terrain,
   spell, potion). A scene takes no content: every word and mark on it is ours, fitted by hand.

   Drawn on the screen's own dot lattice. Units are lattice dots: the SVG covers the glass in whole dots (--_px) from
   its top-left corner, so every mark lands on a dot. Type is Doto, a 5x7 dot font whose dot is a tenth of its size,
   set only at whole scales; the point and colon are square dots. One grid: a 2-dot margin, ×1 labels 7 dots tall,
   and the largest whole scale that fits for the one big thing. Each scene does one job per shape: chip, its one
   essential thing; strip, that and its context; panel, the whole view; large, the whole view with room; portrait,
   stacked.

   Motion is mono's: stepped frames a few times a second, nothing eased. Nothing moves for reduced motion. */
import * as React from "react"

export const SCENES = ["transport", "browser", "levels", "sequencer", "sampler", "tuner", "solar", "scope", "radar", "terrain", "spell", "potion"] as const
export type Scene = (typeof SCENES)[number]
type Shape = "chip" | "strip" | "panel" | "large" | "portrait"
/** A screen's shape from its cells. Large is a panel at least 4 cells wide. */
export const shapeOf = (c: number, r: number): Shape => (c <= 2.5 && r <= 1.25 ? "chip" : r <= 1.25 ? "strip" : r > c ? "portrait" : c >= 4 ? "large" : "panel")

/** What each scene is, for the docs and a screen reader. Each face draws its own take on it, so the words name the
    idea, not one drawing. */
export const SCENE_INFO: Record<Scene, { name: string; shows: string }> = {
  transport: { name: "Transport", shows: "Tape running: the time, and reels turning where there's room." },
  browser: { name: "Browser", shows: "A bank of patches, one chosen at a time." },
  levels: { name: "Levels", shows: "Output levels moving, with their peaks." },
  sequencer: { name: "Sequencer", shows: "A 16-step drum pattern and its playhead." },
  sampler: { name: "Sampler", shows: "A break cut into slices, one playing at a time." },
  tuner: { name: "Tuner", shows: "A note and a needle settling on it." },
  solar: { name: "Solar", shows: "The sky turning: planets on their paths, or the moon through its phases." },
  scope: { name: "Scope", shows: "A trace drawing a loop that slowly changes." },
  radar: { name: "Radar", shows: "Contacts in range, found and followed." },
  terrain: { name: "Terrain", shows: "Land under survey: a landscape, a map or a profile." },
  spell: { name: "Spell", shows: "Runes and a sigil, worked one step at a time." },
  potion: { name: "Potion", shows: "An alchemist at work: something brewing, bubbling and sparkling." },
}

export const REDUCED = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
/* One clock for every scene on the page: a single animation frame loop, which stops when no scene is listening. A
   screen out of view stops listening, so a page of many scenes only draws the ones you can see, and a page with no
   scene in view runs no loop at all. */
const listeners = new Set<() => void>()
let clockNow = 0, clockStart = 0, clockFrame = 0
const tickClock = (ms: number) => { clockNow = (ms - clockStart) / 1000; listeners.forEach((f) => f()); clockFrame = listeners.size ? requestAnimationFrame(tickClock) : 0 }
/** Seconds on the scenes' clock, updated `hz` times a second while the element is in view; 0 for reduced motion. */
export function useSceneTime(ref: React.RefObject<Element | null>, hz: number) {
  const [t, setT] = React.useState(0)
  React.useEffect(() => {
    const el = ref.current
    if (REDUCED || !el) return
    let last = -1
    const listen = () => { const q = Math.floor(clockNow * hz); if (q !== last) { last = q; setT(clockNow) } }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) { listeners.delete(listen); return }
      listeners.add(listen)
      if (!clockFrame) { if (!clockStart) clockStart = performance.now(); clockFrame = requestAnimationFrame(tickClock) }
    })
    io.observe(el)
    return () => { io.disconnect(); listeners.delete(listen) }
  }, [hz])
  return t
}

/* ---------- the dot grid ---------- */
const M = 2, CAP = 7, ADV = 6, PUNCT = 4, ROW = 9
const tw = (str: string, s = 1) => (str ? [...str].reduce((w, c) => w + (c === "." || c === ":" ? PUNCT : ADV) * s, 0) - s : 0)
const fits = (str: string, w: number, s = 1) => tw(str, s) <= w
/** The largest whole scale at which `str` fits w by h dots (at least 1). */
const fit = (str: string, w: number, h: number, max = 6) => { for (let s = max; s > 1; s--) if (tw(str, s) <= w && CAP * s <= h) return s; return 1 }
/** A line shortened by whole words to fit; only a single word too long is cut. Our own words, so rarely needed. */
const shorten = (str: string, w: number, s = 1) => {
  if (fits(str, w, s)) return str
  const words = str.split(" ")
  while (words.length > 1) { words.pop(); if (fits(words.join(" "), w, s)) return words.join(" ") }
  let out = ""; for (const ch of words[0]) { if (!fits(out + ch, w, s)) break; out += ch } return out
}
type Ink = "on" | "dim" | "cut"
const cls = (ink: Ink = "on") => (ink === "dim" ? "sk-mono-dim" : ink === "cut" ? "sk-mono-cut" : undefined)
type Pt = [number, number]
/** Many single dots as one path, so a picture is one element, not thousands. */
const dotPath = (pts: Pt[]) => pts.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join("")
/** A drawing in dots: two inks, each one path. */
function canvas(W: number, H: number) {
  const on: Pt[] = [], dim: Pt[] = []
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H
  const put = (x: number, y: number, ink: "on" | "dim" = "on") => { x = Math.round(x); y = Math.round(y); if (inside(x, y)) (ink === "on" ? on : dim).push([x, y]) }
  const line = (x0: number, y0: number, x1: number, y1: number, ink: "on" | "dim" = "on", every = 1) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1)
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1
    let err = dx + dy, n = 0
    for (;;) { if (n++ % every === 0) put(x0, y0, ink); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx } if (e2 <= dx) { err += dx; y0 += sy } }
  }
  const draw = () => <><path d={dotPath(dim)} className="sk-mono-dim" /><path d={dotPath(on)} /></>
  return { put, line, draw }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
/** Lit when a brightness, 0 to 1, beats the ordered dither at that dot. */
const lit = (x: number, y: number, v: number) => v > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16

/** A line of text on the lattice: `x` its left (or right, or centre) edge, `base` the dot row its letters sit on. */
function T({ x, base, s = 1, text, ink, anchor = "start" }: { x: number; base: number; s?: number; text: string; ink?: Ink; anchor?: "start" | "end" | "middle" }) {
  const w = tw(text, s), x0 = Math.round(anchor === "end" ? x - w : anchor === "middle" ? x - w / 2 : x)
  const parts: React.ReactNode[] = []
  let cx = x0, run = "", runX = x0
  const flush = (k: number) => { if (run) { parts.push(<text key={`t${k}`} x={runX} y={base} fontSize={10 * s} className={cls(ink)}>{run}</text>); run = "" } }
  ;[...text].forEach((c, k) => {
    if (c === "." || c === ":") {
      flush(k)
      parts.push(<rect key={`p${k}`} x={cx + s} y={base - s} width={s} height={s} className={cls(ink)} />)
      if (c === ":") parts.push(<rect key={`q${k}`} x={cx + s} y={base - 5 * s} width={s} height={s} className={cls(ink)} />)
      cx += PUNCT * s
    } else { if (!run) runX = cx; run += c; cx += ADV * s }
  })
  flush(text.length)
  return <>{parts}</>
}
/** A square: filled when on, a one-dot outline when off. */
const Box = ({ x, y, w, h, on, ink }: { x: number; y: number; w: number; h: number; on?: boolean; ink?: Ink }) =>
  on ? <rect x={x} y={y} width={w} height={h} className={cls(ink)} /> : <path d={`M${x} ${y}h${w}v${h}h${-w}Z M${x + 1} ${y + 1}v${h - 2}h${w - 2}v${-(h - 2)}Z`} fillRule="evenodd" className={cls(ink ?? "dim")} />
/** Play, record and stop marks, 5 dots square. */
function Mark({ state, x, y }: { state: "play" | "rec" | "stop"; x: number; y: number }) {
  const rows = state === "play" ? [[0, 0, 1], [0, 1, 3], [0, 2, 5], [0, 3, 3], [0, 4, 1]] : state === "rec" ? [[1, 0, 3], [0, 1, 5], [0, 2, 5], [0, 3, 5], [1, 4, 3]] : [[0, 0, 5], [0, 1, 5], [0, 2, 5], [0, 3, 5], [0, 4, 5]]
  return <>{rows.map(([dx, r, w], i) => <rect key={i} x={x + dx} y={y + r} width={w} height={1} />)}</>
}
/** A title on the left and an aside on the right, the aside left out if both won't fit. */
function Head({ W, title, aside }: { W: number; title: string; aside?: string }) {
  const room = W - 2 * M - 2, both = aside != null && fits(title, room - tw(aside) - 6)
  return <><T x={M + 1} base={M + CAP} text={shorten(title, both ? room - tw(aside!) - 6 : room)} ink="dim" />{both && <T x={W - M - 1} base={M + CAP} text={aside!} ink="dim" anchor="end" />}</>
}
export const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`

type P = { W: number; H: number; shape: Shape; f: number }

/* ======================= practical ======================= */

/** Two tape reels turning in a box, the left one fuller; as dots. */
function reels(c: ReturnType<typeof canvas>, x0: number, y0: number, w: number, h: number, a: number) {
  const R = Math.min(w / 4.6, h * 0.44), sep = R * 1.2, cx = x0 + w / 2, cy = y0 + h / 2
  for (let y = Math.floor(y0); y < y0 + h; y++) for (let x = Math.floor(x0); x < x0 + w; x++) for (const side of [-1, 1]) {
    const ux = x + 0.5 - cx - side * sep, uy = y + 0.5 - cy, r = Math.hypot(ux, uy) / R, th = Math.atan2(uy, ux) - a * (side === -1 ? 1.25 : 1)
    if (r >= 1) continue
    const v = r > 0.9 ? 1 : r < 0.16 ? 0.95 : r < (side === -1 ? 0.78 : 0.55) ? 0.5 : Math.abs(Math.sin(th * 1.5)) > 0.95 ? 0.95 : 0.06
    if (lit(x, y, v)) c.put(x, y)
  }
}

function Transport({ W, H, shape, f }: P) {
  const sec = 132 + f / 4, time = mmss(sec), beat = Math.floor(f / 2) % 4, bar = `BAR ${String(Math.floor(f / 8) + 34).padStart(3, "0")}.${beat + 1}`, prog = (sec % 210) / 210
  const progress = (x: number, y: number, w: number) => { const n = Math.floor((w + 1) / 3); return <g>{Array.from({ length: n }, (_, i) => <rect key={i} x={x + i * 3} y={y} width={2} height={2} className={i / n < prog ? undefined : "sk-mono-dim"} />)}</g> }
  if (shape === "chip") { const s = fit(time, W - 2 * M - 2, H - 2 * M - 6); return <><Mark state="play" x={M + 1} y={M + 1} /><T x={W - M - 1} base={H - M - 1} s={s} text={time} anchor="end" /></> }
  if (shape === "strip") {
    const s = fit(time, W - 4 * M - tw(bar) - 8, H - 2 * M)
    return <><Mark state="play" x={M + 1} y={M + 1} /><T x={M + 9} base={Math.round((H + CAP * s) / 2)} s={s} text={time} />
      <T x={W - M - 1} base={M + CAP} text="SONG" ink="dim" anchor="end" />{H - 2 * M >= 2 * CAP + 2 && <T x={W - M - 1} base={H - M - 1} text={bar} ink="dim" anchor="end" />}</>
  }
  const top = M + CAP
  if (shape === "portrait") {
    const [mm, ss] = time.split(":"), room = H - top - 2 * M - 14, s = fit("00", W - 2 * M - 2, Math.floor((room - 3) / 2))
    return <><Mark state="play" x={M + 1} y={M + 1} /><T x={M + 9} base={top} text="SONG" ink="dim" />
      <T x={M + 1} base={top + M + CAP * s} s={s} text={mm} /><T x={M + 1} base={top + M + 2 * CAP * s + 3} s={s} text={ss} />
      {progress(M, H - M - 13, W - 2 * M)}<T x={M + 1} base={H - M - 1} text={shorten(bar, W - 2 * M - 2)} ink="dim" /></>
  }
  /* panel: the counter, progress and bar; large: the same on the left, the reels on the right */
  const lw = shape === "large" ? Math.floor(W * 0.52) : W, room = H - top - 2 * M - 14, s = fit(time, lw - 2 * M - 2, room)
  const c = canvas(W, H)
  if (shape === "large") reels(c, lw + 2, M + 2, W - lw - M - 4, H - 2 * M - 4, f * 0.15)
  return <><Mark state="play" x={M + 1} y={M + 1} /><T x={M + 9} base={top} text="SONG" ink="dim" />
    {[0, 1, 2, 3].map((b) => <Box key={b} x={lw - M - 1 - (4 - b) * 7 + 2} y={M + 1} w={5} h={5} on={b === beat} ink="on" />)}
    <T x={M + 1} base={top + M + Math.round((room + CAP * s) / 2)} s={s} text={time} />
    {progress(M, H - M - 13, lw - 2 * M)}<T x={M + 1} base={H - M - 1} text={bar} ink="dim" />{c.draw()}</>
}

export const PATCHES = ["Glass Organ", "Pluck 2 Oct", "Drift", "Arpeggio", "Low Tide", "Hold Pad", "Tin Bell", "Sub Bass"]
function Browser({ W, H, shape, f }: P) {
  const n = PATCHES.length, sel = Math.floor(f / 8) % n, it = PATCHES[sel], count = `${sel + 1}/${n}`
  if (shape === "chip" || shape === "strip") {
    const two = H - 2 * M >= ROW + CAP + 1
    return <>{two && <Head W={W} title="BANK 02" aside={count} />}
      <rect x={M} y={H - M - ROW} width={W - 2 * M} height={ROW} />
      {shape === "strip" && <><path className="sk-mono-cut" d={`M${M + 2} ${H - M - 4.5}l3 -3v6Z`} /><path className="sk-mono-cut" d={`M${W - M - 2} ${H - M - 4.5}l-3 -3v6Z`} /></>}
      <T x={shape === "strip" ? W / 2 : M + 2} base={H - M - 1} text={shorten(it, W - 2 * M - (shape === "strip" ? 16 : 4))} ink="cut" anchor={shape === "strip" ? "middle" : "start"} /></>
  }
  const top = M + CAP + 2, rows = Math.max(1, Math.floor((H - top - M) / ROW)), bar = n > rows, lw = W - (bar ? 4 : 0)
  const first = Math.min(Math.max(0, sel - Math.floor(rows / 2)), Math.max(0, n - rows))
  const vals = fits("Glass Organ  08", lw - 2 * M - 4)
  return <><Head W={W} title="BANK 02" aside={count} />
    {PATCHES.slice(first, first + rows).map((x, i) => {
      const y = top + i * ROW, on = first + i === sel
      return <g key={i}>{on && <rect x={M} y={y} width={lw - 2 * M} height={ROW} />}
        <T x={M + 2} base={y + 8} text={shorten(x, lw - 2 * M - 4 - (vals ? 18 : 0))} ink={on ? "cut" : "on"} />
        {vals && <T x={lw - M - 2} base={y + 8} text={String(first + i + 1).padStart(2, "0")} ink={on ? "cut" : "dim"} anchor="end" />}</g>
    })}
    {bar && <g><rect x={W - M - 2} y={top} width={2} height={rows * ROW} className="sk-mono-dim" opacity={0.4} /><rect x={W - M - 2} y={top + Math.round((first / n) * rows * ROW)} width={2} height={Math.max(3, Math.round((rows / n) * rows * ROW))} /></g>}</>
}

export const level = (base: number, f: number, i: number) => Math.min(1, Math.max(0.02, base + 0.22 * Math.sin(f * 0.9 + i * 1.7) + 0.12 * Math.sin(f * 2.3 + i)))
function Levels({ W, H, shape, f }: P) {
  const horiz = shape === "chip" || shape === "strip"
  const chans = horiz ? [["L", 0.62], ["R", 0.58]] as const : [["1", 0.7], ["2", 0.45], ["3", 0.55], ["4", 0.3]] as const
  const lv = chans.map(([, b], i) => level(b, f, i)), pk = chans.map(([, b], i) => Math.max(...[0, 1, 2, 3].map((k) => level(b, f - k, i))))
  const on: string[] = [], off: string[] = [], rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`
  if (horiz) {
    const bh = Math.floor((H - 2 * M + 1) / chans.length), x0 = M + 8, segs = Math.floor((W - M - x0 + 1) / 3)
    chans.forEach((_, i) => { for (let k = 0; k < segs; k++) (k / segs < lv[i] || Math.floor(pk[i] * segs) === k ? on : off).push(rect(x0 + k * 3, M + i * bh, 2, bh - 1)) })
    return <>{chans.map(([l], i) => <T key={l} x={M + 1} base={M + i * bh + Math.min(CAP, bh - 1)} text={l} ink="dim" />)}<path d={off.join("")} className="sk-mono-dim" opacity={0.4} /><path d={on.join("")} /></>
  }
  const scale = shape === "large", top = M + CAP + 3, base = H - M - CAP - 3, segs = Math.max(1, Math.floor((base - top + 1) / 3))
  const right = scale ? tw("-48") + 3 : 0, cw = Math.floor((W - 2 * M - right) / chans.length), bw = Math.max(2, Math.floor(cw * 0.55))
  chans.forEach((_, i) => { const bx = M + i * cw + Math.floor((cw - bw) / 2); for (let k = 0; k < segs; k++) (k / segs < lv[i] || Math.floor(pk[i] * segs) === k ? on : off).push(rect(bx, base - (k + 1) * 3 + 1, bw, 2)) })
  return <><Head W={W} title="MIX" />
    {scale && ["0", "-6", "-12", "-24", "-48"].map((db, i) => <T key={db} x={W - M - 1} base={top + Math.round((i * (segs * 3 - 3)) / 4) + 4} text={db} ink="dim" anchor="end" />)}
    <path d={off.join("")} className="sk-mono-dim" opacity={0.35} /><path d={on.join("")} />
    {chans.map(([l], i) => <T key={l} x={M + i * cw + cw / 2} base={H - M - 1} text={l} ink="dim" anchor="middle" />)}</>
}

const pattern = (on: number[]) => Array.from({ length: 16 }, (_, i) => on.includes(i))
export const DRUMS = [["KICK", pattern([0, 4, 8, 12])], ["SNARE", pattern([4, 12])], ["HAT", pattern([2, 6, 10, 14])], ["CLAP", pattern([13, 15])]] as const
function Sequencer({ W, H, shape, f }: P) {
  const ph = f % 16
  const grid = (st: readonly boolean[], x0: number, y0: number, cols: number, size: number, beatGap: number) => st.map((on, i) => {
    const col = i % cols, row = Math.floor(i / cols), x = x0 + col * (size + 1) + Math.floor(col / 4) * beatGap, y = y0 + row * (size + 3)
    return <g key={i}><Box x={x} y={y} w={size} h={size} on={on} ink="on" />{i === ph && <rect x={x} y={y + size + 1} width={size} height={1} />}</g>
  })
  const top = M + CAP + 2
  if (shape === "large") {
    const lab = tw("SNARE") + 7, pitch = Math.max(ROW, Math.floor((H - top - M) / DRUMS.length)), size = Math.max(3, Math.min(Math.floor((W - 2 * M - lab - 6 - 15) / 16), pitch - 3))
    return <>{[0, 1, 2, 3].map((b) => <T key={b} x={M + lab + b * (4 * (size + 1) + 2)} base={M + CAP} text={String(b + 1)} ink="dim" />)}
      {DRUMS.map(([name, st], r) => { const y = top + r * pitch; return <g key={r}><T x={M + 1} base={y + Math.min(size, CAP)} text={name} ink={r === 0 ? "on" : "dim"} />{grid(st, M + lab, y, 16, size, 2)}</g> })}</>
  }
  const cols = shape === "portrait" ? 4 : shape === "strip" ? 16 : 8, rowsN = 16 / cols, beatGap = cols >= 8 ? 2 : 0, groups = Math.floor((cols - 1) / 4)
  const head = shape !== "chip" || H - 2 * M >= ROW + rowsN * 5, gTop = head ? top : M
  const size = Math.max(2, Math.min(Math.floor((W - 2 * M - (cols - 1) - beatGap * groups) / cols), Math.floor((H - gTop - M - (rowsN - 1) * 3 - 2) / rowsN)))
  const gw = cols * size + (cols - 1) + beatGap * groups, gh = rowsN * (size + 3) - 1
  return <>{head && <Head W={W} title="KICK" aside={String(ph + 1).padStart(2, "0")} />}{grid(DRUMS[0][1], Math.floor((W - gw) / 2), gTop + Math.max(0, Math.floor((H - gTop - M - gh) / 2)), cols, size, beatGap)}</>
}

export const BREAK = Array.from({ length: 160 }, (_, i) => { const x = i / 160, n = 0.5 + 0.5 * Math.sin(x * 47 + 2) * Math.sin(x * 13 + 6); return (0.12 + 0.88 * Math.exp(-((x * 8) % 1) * 5)) * (0.6 + 0.4 * n) })
function Sampler({ W, H, shape, f }: P) {
  const start = 0.06, end = 0.94, head = start + ((f % 40) / 40) * (end - start)
  const wave = (x0: number, y0: number, w: number, h: number, marks: boolean) => {
    const half = Math.max(1, Math.floor(h / 2)), inn: string[] = [], out: string[] = []
    for (let i = 0; i < w; i++) {
      const a = BREAK[Math.floor((i / w) * BREAK.length)], n = Math.max(1, Math.round(a * half)), x = i / w
      ;(x < start || x > end ? out : inn).push(`M${x0 + i} ${y0 + half - n}h1v${n * 2}h-1z`)
    }
    const hx = x0 + Math.floor(head * w)
    return <g><path d={out.join("")} className="sk-mono-dim" opacity={0.5} /><path d={inn.join("")} /><rect x={hx} y={y0} width={1} height={h} className="sk-mono-cut" /><rect x={hx} y={y0} width={1} height={h} opacity={0.7} />
      {marks && <><rect x={x0 + Math.round(start * w)} y={y0 - 1} width={1} height={h + 2} /><rect x={x0 + Math.round(start * w)} y={y0 - 1} width={3} height={1} />
        <rect x={x0 + Math.round(end * w) - 1} y={y0 - 1} width={1} height={h + 2} /><rect x={x0 + Math.round(end * w) - 3} y={y0 - 1} width={3} height={1} />
        {Array.from({ length: 8 }, (_, k) => <rect key={k} x={x0 + Math.round((k / 8) * w)} y={y0 + h + 2} width={1} height={2} className="sk-mono-dim" />)}</>}</g>
  }
  if (shape === "chip") return wave(M, M, W - 2 * M, H - 2 * M, false)
  const top = M + CAP + 3
  if (shape === "strip") return <><Head W={W} title="BREAK 03" aside="1.92s" />{wave(M, top, W - 2 * M, H - top - M, false)}</>
  const foot = shape === "panel" ? 5 : shape === "portrait" ? 2 * ROW + 5 : ROW + 5
  return <><Head W={W} title="BREAK 03" aside="1.92s" />{wave(M, top, W - 2 * M, H - top - M - foot, true)}
    {shape === "large" && <><T x={M + 1} base={H - M - 1} text="START 0.12" ink="dim" /><T x={W - M - 1} base={H - M - 1} text="END 1.80" ink="dim" anchor="end" /></>}
    {shape === "portrait" && <><T x={M + 1} base={H - M - ROW - 1} text="START 0.12" ink="dim" /><T x={M + 1} base={H - M - 1} text="END 1.80" ink="dim" /></>}</>
}

function Tuner({ W, H, shape, f }: P) {
  /* the needle settles toward the note and wanders a little either side, a few cents at a time */
  const cents = Math.round(14 * Math.exp(-(f % 60) / 12) * Math.cos(f * 0.7) + 2 * Math.sin(f * 0.21)), inTune = Math.abs(cents) <= 2
  const label = `${cents > 0 ? "+" : ""}${cents}`
  const scale = (x0: number, y0: number, w: number, h: number) => {
    const ticks: React.ReactNode[] = [], cx = x0 + Math.floor(w / 2), step = w / 10
    for (let k = -5; k <= 5; k++) { const x = Math.round(cx + k * step); ticks.push(<rect key={k} x={x} y={y0 + (k === 0 ? 0 : k % 5 === 0 ? 2 : 4)} width={1} height={k === 0 ? h : k % 5 === 0 ? h - 2 : h - 4} className={k === 0 ? undefined : "sk-mono-dim"} />) }
    const nx = Math.round(cx + (Math.max(-50, Math.min(50, cents)) / 10) * step)
    return <g>{ticks}<rect x={nx - 1} y={y0 - 2} width={3} height={h + 4} />{inTune && <><path d={`M${cx - 9} ${y0 + h / 2 - 3}l4 3l-4 3z`} /><path d={`M${cx + 10} ${y0 + h / 2 - 3}l-4 3l4 3z`} /></>}</g>
  }
  const note = "A4"
  if (shape === "chip") { const s = fit(note, W * 0.42, H - 2 * M), sx = M + tw(note, s) + 6; return <><T x={M + 1} base={Math.round((H + CAP * s) / 2)} s={s} text={note} /><T x={W - M - 1} base={M + CAP} text={label} anchor="end" ink={inTune ? "on" : "dim"} />{scale(sx, H - M - 8, W - M - sx - 1, 6)}</> }
  if (shape === "strip") { const s = fit(note, W * 0.3, H - 2 * M); return <><T x={M + 1} base={Math.round((H + CAP * s) / 2)} s={s} text={note} /><T x={W - M - 1} base={M + CAP} text={`${label} CENTS`} anchor="end" ink="dim" />{scale(Math.round(W * 0.38), H - M - 10, Math.round(W * 0.6) - M, 8)}</> }
  const top = M + CAP, sh = shape === "portrait" ? 14 : 10, room = H - top - 2 * M - sh - 6, s = fit(note, W - 2 * M - 2, room)
  return <><Head W={W} title="TUNER" aside="440 HZ" />
    <T x={W / 2} base={top + M + Math.round((room + CAP * s) / 2)} s={s} text={note} anchor="middle" />
    <T x={W - M - 1} base={H - M - sh - 6} text={label} anchor="end" ink={inTune ? "on" : "dim"} />
    {scale(M + 2, H - M - sh, W - 2 * M - 4, sh)}</>
}

/* ======================= playful ======================= */

function Orbit({ W, H, shape, f }: P) {
  const c = canvas(W, H), pw = W - 2 * M, ph = H - 2 * M, a = f * 0.15
  if (shape === "chip" || shape === "strip") {
    /* a ringed planet, its light slowly turning */
    const cx = M + pw / 2, cy = M + ph / 2, R = Math.min(pw * 0.25, ph * 0.42)
    for (let y = M; y < M + ph; y++) for (let x = M; x < M + pw; x++) {
      const u = (x + 0.5 - cx) / R, v = (y + 0.5 - cy) / R, d2 = u * u + v * v
      let val = d2 < 1 ? 0.15 + 0.85 * (u * -Math.cos(a) * 0.55 + v * (-0.45 - Math.sin(a) * 0.25) + Math.sqrt(1 - d2) * 0.75) : 0
      const e = Math.sqrt((u / 1.75) ** 2 + (v / 0.42) ** 2)
      if (Math.abs(e - 1) < 0.09 && !(d2 < 1 && v < 0)) val = Math.max(val, 0.85)
      if (lit(x, y, val)) c.put(x, y)
    }
    return c.draw()
  }
  /* a sun and four planets on dotted orbits seen at a tilt, inner ones faster, each lit from the sun */
  const tilt = 0.36, cap = shape !== "large" ? ROW : 0, rxMax = Math.min(pw * 0.47, ((ph - cap) * 0.47) / tilt), sunR = Math.max(2, rxMax * 0.13)
  const cx = M + pw / 2, cy = M + (ph - cap) / 2
  const radii = [0.34, 0.54, 0.76, 1].map((k) => k * rxMax), speeds = [1.6, 1, 0.65, 0.4], sizes = [0.05, 0.07, 0.065, 0.09]
  const planets = radii.map((r, i) => { const th = a * speeds[i] * 0.35 + i * 1.7; return { x: r * Math.cos(th), y: r * tilt * Math.sin(th), r: Math.max(1, rxMax * sizes[i]), behind: Math.sin(th) < 0 } })
  for (let y = M; y < M + ph - cap; y++) for (let x = M; x < M + pw; x++) {
    const fx = x + 0.5 - cx, fy = y + 0.5 - cy, inSun = Math.hypot(fx, fy) < sunR
    let v = 0
    radii.forEach((r) => { if (Math.abs(Math.hypot(fx / r, fy / (r * tilt)) - 1) < 1.2 / r && (x + y) % 2 === 0 && !inSun) v = Math.max(v, 0.6) })
    planets.forEach((p) => {
      const d = Math.hypot(fx - p.x, fy - p.y)
      if (d < p.r && !(p.behind && inSun)) v = Math.max(v, 0.55 + 0.45 * Math.max(0, ((fx - p.x) * -p.x + (fy - p.y) * -p.y) / (d * Math.hypot(p.x, p.y) + 1e-6)))
    })
    if (inSun) v = 0.75 + 0.25 * (1 - Math.hypot(fx, fy) / sunR)
    if (lit(x, y, v)) c.put(x, y)
  }
  return <>{c.draw()}{cap > 0 && <T x={W / 2} base={H - M - 1} text="4 VOICES" ink="dim" anchor="middle" />}</>
}

function Scope({ W, H, shape, f }: P) {
  const c = canvas(W, H), grid = shape !== "chip" && shape !== "strip"
  const lab = shape === "strip" ? tw("3:2") + 8 : 0, head = shape === "large" ? ROW + 1 : 0
  const x0 = M + lab, y0 = M + head, w = W - 2 * M - lab, h = H - 2 * M - head
  if (grid) {
    for (let k = 1; k < 8; k++) c.line(x0 + (k * w) / 8, y0, x0 + (k * w) / 8, y0 + h - 1, "dim", 3)
    for (let k = 1; k < 6; k++) c.line(x0, y0 + (k * h) / 6, x0 + w - 1, y0 + (k * h) / 6, "dim", 3)
  }
  /* a 3:2 figure whose phase drifts, so the loop turns over itself */
  const ph = f * 0.06, rx = w / 2 - 3, ry = h / 2 - 3, cx = x0 + w / 2, cy = y0 + h / 2
  let px = 0, py = 0
  for (let i = 0; i <= 360; i++) {
    const t = (i / 360) * Math.PI * 2, x = cx + rx * Math.sin(3 * t + ph), y = cy + ry * Math.sin(2 * t)
    if (i) c.line(px, py, x, y); px = x; py = y
  }
  return <>{c.draw()}{shape === "strip" && <><T x={M + 1} base={M + CAP} text="3:2" /><T x={M + 1} base={H - M - 1} text="XY" ink="dim" /></>}
    {shape === "large" && <><T x={M + 2} base={M + CAP + 1} text="CH1 1V" ink="dim" /><T x={W - M - 2} base={M + CAP + 1} text="CH2 1V" ink="dim" anchor="end" /></>}</>
}

export const CONTACTS = [[0.62, 0.7], [0.35, 2.1], [0.82, 3.4], [0.5, 4.6], [0.25, 5.6]] as const
function Radar({ W, H, shape, f }: P) {
  const c = canvas(W, H), sweep = (f * 0.12) % (Math.PI * 2)
  const side = shape === "large" ? Math.floor(W * 0.5) : shape === "chip" || shape === "strip" ? Math.min(W, H) : W
  const top = shape === "portrait" ? M : M, area = shape === "portrait" ? Math.min(W, H - 3 * ROW) : Math.min(side, H)
  const R = Math.floor(area / 2) - M, cx = M + R + (shape === "panel" ? Math.floor((W - 2 * M - 2 * R) / 2) : 0), cy = top + R + (shape === "portrait" ? 0 : Math.floor((H - 2 * M - 2 * R) / 2))
  const since = (ang: number) => ((sweep - ang) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)
  for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, r = Math.hypot(dx, dy) / R
    if (r > 1.02) continue
    const ang = Math.atan2(dy, dx), d = since(ang)
    if (Math.abs(r - 1) < 0.6 / R || ((Math.abs(r - 0.66) < 0.6 / R || Math.abs(r - 0.33) < 0.6 / R) && (x + y) % 2 === 0)) { c.put(x, y, "dim"); continue }
    if ((x === cx || y === cy) && (x + y) % 2 === 0) { c.put(x, y, "dim"); continue }
    if (d < 0.9 && r < 1 && lit(x, y, (1 - d / 0.9) * 0.55)) c.put(x, y)
  }
  c.line(cx, cy, cx + Math.cos(sweep) * R, cy + Math.sin(sweep) * R)
  const lits = CONTACTS.map(([r, ang]) => ({ x: cx + Math.cos(ang) * r * R, y: cy + Math.sin(ang) * r * R, v: Math.max(0, 1 - since(ang) / 4.5) }))
  lits.forEach((b) => { if (b.v > 0.15) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) c.put(b.x + dx, b.y + dy, b.v > 0.5 ? "on" : "dim") })
  const seen = lits.filter((b) => b.v > 0.15).length
  const list = CONTACTS.map(([r, ang], i) => `${String.fromCharCode(65 + i)} ${String(Math.round(((ang * 180) / Math.PI + 90) % 360)).padStart(3, "0")} ${(r * 12).toFixed(1)}`)
  return <>{c.draw()}
    {(shape === "chip" || shape === "strip") && <><T x={W - M - 1} base={M + CAP} text="TGT" ink="dim" anchor="end" /><T x={W - M - 1} base={H - M - 1} s={shape === "strip" ? 2 : 1} text={String(seen).padStart(2, "0")} anchor="end" /></>}
    {shape === "strip" && <T x={W - M - 1 - 30} base={H - M - 1} text="RANGE 12" ink="dim" anchor="end" />}
    {shape === "large" && <><T x={W - M - 1} base={M + CAP} text="CONTACTS" ink="dim" anchor="end" />{list.slice(0, Math.floor((H - 2 * M - ROW) / ROW)).map((l, i) => <T key={i} x={W - M - 1} base={M + CAP + (i + 1) * ROW + 2} text={l} ink={lits[i].v > 0.5 ? "on" : "dim"} anchor="end" />)}</>}
    {shape === "portrait" && <><T x={M + 1} base={H - M - ROW - 1} text={`TGT ${String(seen).padStart(2, "0")}`} /><T x={M + 1} base={H - M - 1} text="RANGE 12" ink="dim" /></>}</>
}

function Terrain({ W, H, f }: P) {
  const c = canvas(W, H), hz = Math.round(M + (H - 2 * M) * 0.46), vx = W / 2, bottom = H - M - 1
  /* the sun: a disc on the horizon, cut by stripes that thicken toward the ground */
  const sr = Math.max(3, Math.round(Math.min(W, H) * 0.26))
  for (let y = hz - sr; y < hz; y++) for (let x = Math.round(vx - sr); x <= vx + sr; x++) {
    const d = Math.hypot(x + 0.5 - vx, y + 0.5 - hz); if (d > sr) continue
    const k = (hz - y) / sr, gap = 1 + Math.floor((1 - k) * 3)
    if ((hz - y) % (gap + 3) >= gap || k > 0.55) c.put(x, y)
  }
  /* hills along the horizon, outline only, in front of the sun */
  let py = hz
  for (let x = M; x < W - M; x++) {
    const u = x / W, y = Math.round(hz - Math.max(0, (Math.sin(u * 9.5) * 0.5 + Math.sin(u * 23 + 1) * 0.3 + 0.35)) * (H * 0.12))
    for (let yy = y + 1; yy < hz; yy++) c.put(x, yy, "dim")
    c.line(x - 1, py, x, y); py = y
  }
  for (let x = M; x < W - M; x++) c.put(x, hz)
  /* the ground: lines from the vanishing point, and cross lines running toward you, spaced by depth */
  for (let k = -10; k <= 10; k++) c.line(vx + k * (W / 40), hz + 1, vx + k * (W / 6), bottom, "on", 1)
  const N = 7, scroll = (f * 0.18) % 1
  for (let k = 0; k < N; k++) { const z = (k + scroll) / N, y = Math.round(hz + 1 + (bottom - hz - 1) * z * z); if (y > hz + 2) c.line(M, y, W - M - 1, y, "on") }
  /* a few stars */
  for (let i = 0; i < 18; i++) { const x = M + ((i * 53) % (W - 2 * M)), y = M + ((i * 29) % Math.max(1, hz - sr - M - 2)); if (Math.hypot(x - vx, y - hz) > sr + 2) c.put(x, y, "dim") }
  return c.draw()
}

/** Our own runes, 3 dots wide and 5 tall, one string per row. */
export const RUNES = [["010", "111", "010", "010", "010"], ["101", "010", "101", "010", "101"], ["110", "101", "110", "100", "100"], ["111", "001", "010", "100", "111"], ["010", "101", "111", "101", "010"], ["100", "110", "101", "110", "100"], ["011", "100", "010", "001", "110"]]
function Spell({ W, H, shape, f }: P) {
  const n = 7, p = (f * 0.1) % (n + 2), traced = Math.min(n, Math.floor(p))
  if (shape === "chip" || shape === "strip") {
    /* too small for the circle: the runes are cast one at a time. A big rune draws itself dot by dot, flashes as it
       binds, and throws sparks; then the next. A strip shows all seven beside it, lit as they are bound. */
    const per = 14, i = Math.floor(f / per) % n, t = f % per, done = (k: number) => k < i
    const cells: [number, number][] = []
    RUNES[i].forEach((row, y) => [...row].forEach((d, x) => d === "1" && cells.push([x, y])))
    const shown = t < 8 ? Math.ceil(((t + 1) / 8) * cells.length) : cells.length
    const text = shape === "strip" ? Math.max(tw("BINDING"), tw("BOUND")) + 8 : 0
    const sc = Math.max(1, Math.floor((H - 2 * M - 4) / 5)), bw = 3 * sc, bh = 5 * sc
    const bx = shape === "chip" ? Math.floor((W - bw) / 2) : M + 6, by = Math.floor((H - bh) / 2)
    const sq = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`
    const on: string[] = [], dim: string[] = [], cut: string[] = []
    const flash = t >= 8 && t < 10
    if (flash) on.push(sq(bx - sc, by - sc, bw + 2 * sc, bh + 2 * sc))
    cells.forEach(([x, y], k) => (k < shown ? (flash ? cut : on) : dim).push(sq(bx + x * sc, by + y * sc, sc, sc)))
    /* sparks flying out from the rune once it binds */
    if (t >= 9) {
      const d = (t - 8) * Math.max(2, sc), cx = bx + bw / 2, cy = by + bh / 2
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + i, x = Math.round(cx + Math.cos(a) * (bw / 2 + d)), y = Math.round(cy + Math.sin(a) * (bh / 2 + d * 0.6)); if (x > M && x < W - M - text && y > M && y < H - M) (k % 2 ? dim : on).push(sq(x, y, 1, 1)) }
    }
    /* the strip: all seven runes small, the bound ones lit and the one being cast underlined */
    if (shape === "strip") {
      const x0 = bx + bw + 3 * sc + 6, avail = W - M - text - x0
      const rs = [3, 2, 1].find((k) => 5 * k + 3 <= H - 2 * M && n * 5 * k - 2 * k <= avail) ?? 1, y0 = Math.floor((H - 5 * rs) / 2)
      /* a dot apart when two won't fit, so all seven show */
      const pitch = 3 * rs + (n * 5 * rs - 2 * rs <= avail ? 2 * rs : rs)
      RUNES.forEach((rune, k) => {
        const x = x0 + k * pitch
        if (x + 3 * rs > W - M - text) return
        rune.forEach((row, y) => [...row].forEach((dd, xx) => { if (dd === "1") (done(k) ? on : dim).push(sq(x + xx * rs, y0 + y * rs, rs, rs)) }))
        if (k === i) on.push(sq(x, y0 + 5 * rs + 2, 3 * rs, 1))
      })
    }
    return <><path d={dim.join("")} className="sk-mono-dim" /><path d={on.join("")} /><path d={cut.join("")} className="sk-mono-cut" />
      {shape === "strip" && <><T x={W - M - 1} base={M + CAP} text="BINDING" ink="dim" anchor="end" /><T x={W - M - 1} base={H - M - 1} text={`${i + 1}/${n}`} anchor="end" /></>}</>
  }
  const c = canvas(W, H), cap = shape === "panel" || shape === "portrait" || shape === "large" ? ROW + 1 : 0
  const text = 0
  const aw = W - 2 * M - text, ah = H - 2 * M - cap, R = Math.floor(Math.min(aw, ah) / 2) - 1
  const cx = M + (text ? R + 1 : Math.floor(aw / 2)), cy = M + Math.floor(ah / 2), turn = f * 0.02
  const ring = (r: number, ink: "on" | "dim", every = 1) => { const k = Math.max(24, Math.round(r * 7)); for (let i = 0; i < k; i += every) { const t = (i / k) * Math.PI * 2; c.put(cx + Math.cos(t) * r, cy + Math.sin(t) * r, ink) } }
  /* two rings, and the runes between them turning slowly on a wide enough band */
  ring(R, "on"); const band = R >= 14
  const inner = band ? R - 8 : R - 2
  ring(inner, band ? "on" : "dim", band ? 1 : 2)
  const at = (i: number, r: number) => { const t = -Math.PI / 2 + (i / n) * Math.PI * 2 + turn; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r] as const }
  if (band) for (let i = 0; i < n; i++) {
    const t = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI * 2 - turn * 2, rx = Math.round(cx + Math.cos(t) * (R - 4) - 1), ry = Math.round(cy + Math.sin(t) * (R - 4) - 2)
    RUNES[i].forEach((row, y) => [...row].forEach((d, x) => d === "1" && c.put(rx + x, ry + y)))
  }
  /* the star: seven points joined every third, each line tracing in turn, then the whole holds bright and starts again */
  const r = inner - 1, step = 3
  for (let k = 0; k < n; k++) {
    const [x0, y0] = at((k * step) % n, r), [x1, y1] = at(((k + 1) * step) % n, r)
    c.line(x0, y0, x1, y1, "dim", 2)
    const done = Math.min(1, Math.max(0, p - k))
    if (done > 0) c.line(x0, y0, x0 + (x1 - x0) * done, y0 + (y1 - y0) * done, "on")
  }
  for (let i = 0; i < n; i++) { const [x, y] = at(i, r); c.put(x, y); if (R >= 10) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.put(x + dx, y + dy) }
  /* sparks at the key moments, as on the small screens: a few from each point as its line arrives, and a burst from
     the centre across the circle when the sigil binds */
  /* each spark a short streak of two dots, long ones lit, short ones faint, flying outward */
  const burst = (x: number, y: number, d: number, k: number, rays: number) => { for (let j = 0; j < rays; j++) { const t = (j / rays) * Math.PI * 2 + k, len = j % 2 ? 1 : 2; for (let q = 0; q < len; q++) c.put(x + Math.cos(t) * (d + q), y + Math.sin(t) * (d + q), j % 2 ? "dim" : "on") } }
  for (let k = 0; k < n; k++) { const dt = p - (k + 1); if (dt >= 0 && dt < 0.5) { const [x, y] = at(((k + 1) * step) % n, r); burst(x, y, 2 + dt * 12, k, 8) } }
  if (p >= n && p < n + 1) {
    /* the binding: two waves of streaks out from the centre, the second past the ring, and the ring's runes flaring */
    const d = p - n
    for (const [delay, rays, len] of [[0, 20, 3], [0.35, 14, 2]] as const) if (d >= delay) { const e = (d - delay) / (1 - delay), dist = 3 + e * (R + 2 - 3); for (let j = 0; j < rays; j++) { const t = (j / rays) * Math.PI * 2 + delay; for (let q = 0; q < len; q++) c.put(cx + Math.cos(t) * (dist + q), cy + Math.sin(t) * (dist + q), q === 0 ? "on" : "dim") } }
    if (d < 0.5) ring(R + 2, "dim", 2)
  }
  /* the centre: a dot that grows as the star completes */
  const lit3 = p >= n ? 2 : 1
  for (let y = -lit3; y <= lit3; y++) for (let x = -lit3; x <= lit3; x++) if (x * x + y * y <= lit3 * lit3) c.put(cx + x, cy + y)
  return <>{c.draw()}
    {cap > 0 && (() => { const long = traced >= n ? "SIGIL BOUND" : `BINDING ${traced}/${n}`, short = traced >= n ? "BOUND" : `${traced}/${n}`; return <T x={W / 2} base={H - M - 1} text={fits(long, W - 2 * M - 2) ? long : short} ink={traced >= n ? "on" : "dim"} anchor="middle" /> })()}</>
}

/* ---------- potion: an alchemist's bench ---------- */
/** A round-bottomed flask: its bulb at (cx, cy) with radius r, a neck rising from the top, liquid up to `level` (0 to 1
 *  of the bulb), sloshing a little, with bubbles rising through it. */
function flask(c: ReturnType<typeof canvas>, cx: number, cy: number, r: number, level: number, f: number) {
  const neckW = Math.max(2, Math.round(r * 0.42)), neckH = Math.round(r * 0.9), top = cy - r, surface = cy + r - level * 2 * r
  for (let y = Math.floor(cy - r - neckH); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy), inNeck = Math.abs(x + 0.5 - cx) <= neckW / 2 && y < top + 2 && y >= cy - r - neckH
    const rim = Math.abs(d - r) < 0.7 && !(Math.abs(x + 0.5 - cx) < neckW / 2 && y < cy), neckWall = Math.abs(Math.abs(x + 0.5 - cx) - neckW / 2) < 0.6 && y < top + 2 && y >= cy - r - neckH
    if (rim || neckWall) { c.put(x, y); continue }
    const wave = Math.sin(x * 0.5 + f * 0.4) * 0.8
    if (d < r - 0.7 && !inNeck && y + 0.5 > surface + wave && lit(x, y, 0.5)) c.put(x, y)
  }
  c.line(cx - neckW / 2 - 1, cy - r - neckH, cx + neckW / 2 + 1, cy - r - neckH)
  /* bubbles: small rings rising from the bottom to the surface */
  for (let i = 0; i < 4; i++) {
    const span = Math.max(1, cy + r - 2 - surface), y = cy + r - 2 - ((f * (1 + (i % 2) * 0.6) + i * 7) % span), x = cx + Math.sin(i * 2.3 + y * 0.4) * r * 0.45
    if (y > surface + 1) { for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.put(x + dx, y + dy) }
  }
  return { mouthX: cx, mouthY: cy - r - neckH }
}
/** A beaker: an open glass with a lip, filled to `level`. */
function beaker(c: ReturnType<typeof canvas>, x0: number, y0: number, w: number, h: number, level: number) {
  c.line(x0, y0, x0, y0 + h); c.line(x0 + w, y0, x0 + w, y0 + h); c.line(x0, y0 + h, x0 + w, y0 + h); c.put(x0 - 1, y0); c.put(x0 + w + 1, y0)
  const s = y0 + h - level * h
  for (let y = Math.ceil(s); y < y0 + h; y++) for (let x = x0 + 1; x < x0 + w; x++) if (lit(x, y, y === Math.ceil(s) ? 1 : 0.5)) c.put(x, y)
  for (let k = 1; k < 4; k++) c.put(x0 + 1, y0 + Math.round((k * h) / 4), "dim")
}
/** A four-pointed sparkle that twinkles between a dot and a cross. */
const sparkle = (c: ReturnType<typeof canvas>, x: number, y: number, big: boolean) => { c.put(x, y); if (big) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [2, 0], [0, -2], [0, 2]]) c.put(x + dx, y + dy, Math.abs(dx) + Math.abs(dy) > 1 ? "dim" : "on") }

function Potion({ W, H, shape, f }: P) {
  const c = canvas(W, H), brew = (f % 80) / 80
  const cap = shape === "panel" || shape === "portrait" || shape === "large" ? ROW + 1 : 0, text = shape === "strip" ? tw("BREW 00%") + 6 : 0
  const area = { x: M, y: M, w: W - 2 * M - text, h: H - 2 * M - cap }
  const vapour = (x: number, y: number, rise: number, spread: number) => {
    for (let i = 0; i < 7; i++) {
      const t = ((f * 0.6 + i * 9) % 30) / 30, vy = y - t * rise, vx = x + Math.sin(t * 6 + i) * spread * t
      if (vy > M) { if (i % 3 === 0) sparkle(c, vx, vy, Math.floor(f / 3 + i) % 2 === 0); else c.put(vx, vy, "dim") }
    }
  }
  if (shape === "chip" || shape === "portrait") {
    /* the flask alone, bubbling, with its vapour */
    const r = Math.floor(Math.min(area.w * 0.36, (area.h - 4) / (shape === "portrait" ? 2.6 : 2.2))), cx = area.x + area.w / 2, cy = area.y + area.h - r - 1
    const m = flask(c, cx, cy, r, 0.55, f)
    vapour(m.mouthX, m.mouthY - 1, Math.max(4, m.mouthY - M - 1), r * 0.8)
  } else {
    /* the bench: a burner under the flask, a tube from its neck down into a beaker, a drop running along it */
    const large = shape === "large", rackW = large ? Math.floor(area.w * 0.26) : 0, bw = area.w - rackW
    const r = Math.floor(Math.min(bw * 0.18, (area.h - 9) / 3)), cx = area.x + Math.round(bw * 0.27), cy = area.y + area.h - r - 5
    const m = flask(c, cx, cy, r, 0.5, f)
    /* the burner: a stand and a flame that flickers */
    c.line(cx - r * 0.6, area.y + area.h - 1, cx + r * 0.6, area.y + area.h - 1)
    const fl = 2 + (f % 3)
    for (let k = 0; k < fl; k++) c.line(cx - (fl - k) * 0.6, area.y + area.h - 2 - k, cx + (fl - k) * 0.6, area.y + area.h - 2 - k, k % 2 ? "dim" : "on")
    /* the beaker, filling as the brew goes */
    const bW = Math.max(6, Math.round(r * 1.1)), bH = Math.max(6, Math.round(r * 1.5)), bx = area.x + Math.round(bw * 0.72) - bW / 2, by = area.y + area.h - bH - 1
    beaker(c, Math.round(bx), by, bW, bH, 0.15 + 0.7 * brew)
    /* the tube: up from the neck, across, and down into the beaker */
    const ty = Math.max(area.y + 3, m.mouthY - 3), ex = Math.round(bx + bW / 2)
    c.line(m.mouthX, m.mouthY, m.mouthX, ty); c.line(m.mouthX, ty, ex, ty); c.line(ex, ty, ex, by - 1)
    const path = (m.mouthY - ty) + (ex - m.mouthX) + (by - 1 - ty), d = (f * 1.5) % path
    const [dx, dy] = d < m.mouthY - ty ? [m.mouthX, m.mouthY - d] : d < m.mouthY - ty + (ex - m.mouthX) ? [m.mouthX + (d - (m.mouthY - ty)), ty] : [ex, ty + (d - (m.mouthY - ty) - (ex - m.mouthX))]
    for (const [ox, oy] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) c.put(dx + ox + 1, dy + oy + 1)
    vapour(ex, by - 2, Math.max(3, by - M - 3), bW * 0.6)
    if (large) {
      /* a rack of three vials, each a different brew */
      const vx0 = area.x + bw + 4, vw = Math.max(3, Math.floor((rackW - 12) / 3)), vh = Math.round(area.h * 0.5), vy = area.y + area.h - vh - 1
      c.line(vx0 - 2, vy + Math.round(vh * 0.35), area.x + area.w, vy + Math.round(vh * 0.35), "dim")
      ;[0.8, 0.45, 0.65].forEach((lv, i) => beaker(c, vx0 + i * (vw + 4), vy, vw, vh, lv))
    }
  }
  return <>{c.draw()}
    {shape === "strip" && <><T x={W - M - 1} base={M + CAP} text="BREW" ink="dim" anchor="end" /><T x={W - M - 1} base={H - M - 1} s={H - 2 * M >= 2 * CAP + 5 ? 1 : 1} text={`${Math.round(brew * 100)}%`} anchor="end" /></>}
    {cap > 0 && <T x={W / 2} base={H - M - 1} text={shape === "portrait" ? "BREWING" : `ELIXIR 03  ${Math.round(brew * 100)}%`} ink="dim" anchor="middle" />}
</>
}

const DRAW: Record<Scene, (p: P) => React.ReactNode> = {
  transport: Transport, browser: Browser, levels: Levels, sequencer: Sequencer, sampler: Sampler, tuner: Tuner,
  solar: Orbit, scope: Scope, radar: Radar, terrain: Terrain, spell: Spell, potion: Potion,
}
const PACE: Partial<Record<Scene, number>> = { levels: 110, scope: 120, radar: 120, potion: 140, spell: 150 }

/** One scene on a mono screen. Measures its glass in lattice dots, then draws in them. */
export function MonoScene({ scene, cols, rows }: { scene: Scene; cols: number; rows: number }) {
  const ref = React.useRef<SVGSVGElement>(null)
  const [dims, setDims] = React.useState<{ W: number; H: number; px: number } | null>(null)
  React.useLayoutEffect(() => {
    const glass = ref.current?.parentElement
    if (!glass) return
    /* layout size, not on-screen size: a preview may scale the part with a transform. A glass with no size yet (hidden,
       or before its first layout) draws nothing: the scenes inset from the edges, and at 0 dots their bars would have
       negative sizes. */
    const measure = () => {
      const px = parseFloat(getComputedStyle(glass).backgroundSize) || 3
      const W = Math.floor(glass.offsetWidth / px), H = Math.floor(glass.offsetHeight / px)
      setDims(W > 0 && H > 0 ? { W, H, px } : null)
    }
    measure()
    const ro = new ResizeObserver(measure); ro.observe(glass); return () => ro.disconnect()
  }, [])
  const ms = PACE[scene] ?? 250, f = Math.floor((useSceneTime(ref, 1000 / ms) * 1000) / ms)
  const Draw = DRAW[scene]
  return (
    <svg ref={ref} className="sk-mono" viewBox={dims ? `0 0 ${dims.W} ${dims.H}` : "0 0 1 1"} role="img" aria-label={`${SCENE_INFO[scene].name}: ${SCENE_INFO[scene].shows}`}
      style={dims ? { inset: "0 auto auto 0", width: dims.W * dims.px, height: dims.H * dims.px } : undefined}>
      {dims && <Draw W={dims.W} H={dims.H} shape={shapeOf(cols, rows)} f={f} />}
    </svg>
  )
}
