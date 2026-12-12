"use client"
/* Display: a screen set into a body. `face` is the screen's technology:
   - mono: a dot-matrix screen. The pixel lattice shows, unlit dots and all, and type is set in a dot-matrix face
     (Doto). It draws every scene (display-scenes.tsx).
   - vfd: segment digits that light over their ghosted, unlit segments, as on a vacuum fluorescent or LED readout,
     with printed labels on the glass. Empty, it shows a live scene laid out for the screen's shape.
   - lcd: a segment LCD: a counter in segment digits with a sheet of icons round it, each lit or unlit, as on a
     pocket sampler. Empty, it shows a live sheet laid out for the screen's shape.
   - vector: a colour OLED drawn in hairlines: big thin numerals on black, with a few accent colours. Empty, it shows a
     tape transport, a mixer or a player, laid out for the screen's shape; only its counters run and its reels turn.
   - glass: a TFT LCD: black rounded widgets over Edge, a soft form larger than the screen whose curved edge crosses
     the glass, moving slowly in the tint's colours (display-glass-edge.tsx).
   A Display shows a readout (label, value, unit, status: your values) or a `scene`, one of twelve views we design,
   the same view on every face as closely as its technology allows. Faces get scenes one at a time:
   mono has them all. `screen` puts your own content in the glass instead, on any face. With none, the glass is dark.
   Crisp, no glow. Colour only for state: `tone` colours the value. */
import * as React from "react"
import { GLYPHS, type GlyphName } from "@/lib/glyphs"
import { cn, usePart, type PartProps, type Tone, type Material, DEFAULT_SPANS } from "@/lib/synthkit"
import { MonoScene, SCENES, SCENE_INFO, type Scene } from "@/components/synthkit/display-scenes"
import type { GlassTint } from "@/components/synthkit/display-glass-edge"

/* The scenes of the vector, vfd, lcd and glass faces, and the glass face's moving ground, are fetched the first time a
   screen with that face needs them, so a project pays only for the faces it uses. Until a set arrives the glass is
   dark, as a screen is before it lights. The paths are relative because the files install side by side. */
const VectorScenes = React.lazy(() => import("./display-scenes-vector").then((m) => ({ default: m.VectorScene })))
const SegmentScene = React.lazy(() => import("./display-scenes-segment").then((m) => ({ default: m.SegmentScene })))
const GlassScene = React.lazy(() => import("./display-scenes-glass").then((m) => ({ default: m.GlassScene })))
const GlassEdge = React.lazy(() => import("./display-glass-edge").then((m) => ({ default: m.GlassEdge })))

/** One of the twelve views a Display can show in place of a readout. */
export type DisplayScene = Scene
export { SCENES as DISPLAY_SCENES, SCENE_INFO as DISPLAY_SCENE_INFO }

const warned = new Set<string>()
const warnOnce = (msg: string) => { if (!warned.has(msg)) { warned.add(msg); console.warn(`SynthKit: ${msg}`) } }

/** The icons an lcd draws, each in a 24-unit box: our own set. */
/** A named indicator. label names it (and is what a screen reader hears); on lights it; tone is its colour when lit.
    On an lcd, icon draws that icon in place of the word. */
export type DisplayStatus = { label: string; tone?: Tone; on?: boolean; icon?: GlyphName }
/** One readout in a row of them: its printed label and its value. */
export type DisplayField = { label: string; value: string }
export type DisplayFace = "mono" | "vfd" | "lcd" | "vector" | "glass"
export type DisplayTint = "white" | "amber" | "red" | "cyan" | "blue" | "violet" | "green"
/** The tints each face comes in. Display takes only its face's own, so a tint another face has is a type error. */
type FaceTints = { mono: "white" | "amber"; lcd: "white" | "amber"; vfd: "amber" | "red" | "cyan"; vector: "white"; glass: "blue" | "red" | "violet" | "green" }

export type DisplayProps = PartProps & {
  /** Shows one of our moving scenes in place of a readout. The practical ones are transport, browser, levels,
   *  sequencer, sampler and tuner. The playful ones are solar, scope, radar, terrain, spell and potion. A scene
   *  moves calmly on its own and takes no content. For your own values, use label, value, unit and status. Each face
   *  draws all twelve in its own way. The vector, vfd, lcd and glass faces fetch their scenes the first time one is
   *  shown, and the glass is dark until they arrive. Default: none. */
  scene?: DisplayScene
  /** Prints small type at the top left. */
  label?: React.ReactNode
  /** Shows the one big value. On mono it can be any content. The other faces draw text or a number. vfd and lcd show
   *  only digits and the few letters segments can make. */
  value?: React.ReactNode
  /** Prints small type after the value. */
  unit?: React.ReactNode
  /** Lights named indicators in their tone when on. mono shows lights down the right edge, vfd printed words and lcd
   *  icons round the counter (give each an icon). vector shows dots and glass shows pills. */
  status?: DisplayStatus[]
  /** Colours the value to show state. */
  tone?: Tone
  /** Sets the screen's technology. mono is a dot-matrix screen. vfd shows segment digits over their faint unlit
   *  segments. lcd is a segment counter with a sheet of icons round it. vector is a colour OLED drawn in hairlines.
   *  glass is a TFT LCD with widgets over a slowly moving colour backdrop. Default: mono. */
  face?: DisplayFace
  /** Sets the screen colour. mono and lcd come in white or amber, and vfd in amber, red or cyan. vector is white,
   *  with its own accents. glass comes in blue, red, violet or green, the colours of its moving backdrop. Any
   *  other tint for the face is a type error. Default: white on mono, lcd and vector, amber on vfd, blue on glass. */
  tint?: DisplayTint
  /** Shows several readouts side by side, each with its label above it, such as track, index and time. Use it in
   *  place of label and value. vfd only. */
  fields?: DisplayField[]
  /** Puts your own screen in the glass: anything you draw (an SVG, a canvas, HTML), filling it in place of the
   *  readout or a scene. Behind it the glass is plain black on every face, in the same surround; your content brings
   *  its own light, colour and type. Given with label, value, unit, status, fields, scene or children, it shows
   *  alone and warns. Default: none. */
  screen?: React.ReactNode
  /** Drops the surround, so the screen is cut straight into the surface under it and fills its cell. Default: false. */
  flush?: boolean
  /** Covers the whole part in one pane of black glass, set into the surface under it. The screen shows through a
   *  window in the pane's black mask, --sk-bezel in from its edge, so the surround is glass, not body. The pane is
   *  always black, so material, finish and color don't change it, and flush has nothing more to drop. Default: false. */
  lens?: boolean
  /** Draws graphics, such as an SVG, between the label and the value. Drawn in currentColor, they take the screen's
   *  ink. mono only. */
  children?: React.ReactNode
  /** Sets the body around the screen. A <SynthKit> or Case around the display doesn't change it. */
  material?: Material
  className?: string
  style?: React.CSSProperties
}

/* Doto draws ':' as a tall glyph; on a dot-matrix a colon is two pixels, so draw it as two. */
const dots = (v: React.ReactNode) =>
  typeof v === "string"
    ? v.split(/([:.])/).map((part, i) => (part === ":" ? <span key={i} className="sk-colon" aria-hidden /> : part === "." ? <span key={i} className="sk-point" aria-hidden /> : part))
    : v

export function Display<F extends DisplayFace = "mono">({ scene, label, value, unit, status, tone, face: faceAsk, tint, fields, flush: flat, lens, screen, children, material = "night", finish, color, span, at, silent, className, style }: DisplayProps & { face?: F; tint?: FaceTints[F] }) {
  const face: DisplayFace = faceAsk ?? "mono"
  /* a lens sits in the surface like a flush part: it has no body of its own */
  const flush = flat || lens
  const part = usePart({ material, finish, color, span, at, silent }, "4x1", false, flush, { name: "Display", min: "2x1" })
  const tints: DisplayTint[] = face === "vfd" ? ["amber", "red", "cyan"] : face === "glass" ? ["blue", "red", "violet", "green"] : face === "vector" ? ["white"] : ["white", "amber"]
  if (face !== "vfd" && face !== "mono" && fields) warnOnce(`fields are for a vfd Display; a ${face} Display shows one value.`)
  if (tint && !tints.includes(tint)) warnOnce(`a ${face} Display comes in ${tints.join(", ")}, not ${tint}; it shows ${tints[0]}.`)
  const t = tint && tints.includes(tint) ? tint : tints[0]
  if (face !== "mono" && children) warnOnce(`a ${face} Display has no graphics; its children are not shown.`)
  if (face !== "mono" && value != null && typeof value !== "string" && typeof value !== "number") warnOnce(`a ${face} Display draws its value, so it must be text or a number; this one is not shown.`)
  if (face === "mono" && fields) warnOnce("fields are for a vfd Display; a mono Display shows label and value.")
  if (scene && !SCENES.includes(scene)) warnOnce(`a Display has no scene "${scene}". Scenes: ${SCENES.join(", ")}.`)
  const shell = (inner: React.ReactNode, said: string, extra?: Record<string, string | undefined>) => (
    <div className={cn("sk sk-display", className)} {...part.attrs} data-tone={tone} data-tint={t === "amber" ? "amber" : undefined} data-flush={flush ? "" : undefined} data-lens={lens ? "" : undefined} {...extra} style={{ ...part.style, ...style }}>
      <div className="sk-well"><div className="sk-body"><div className="sk-glass" role="group" aria-label={said}>{inner}</div></div></div>
    </div>
  )
  if (screen != null) {
    if (label != null || value != null || unit != null || status?.length || fields?.length || scene || children != null)
      warnOnce("a Display with a screen shows only that; its label, value, unit, status, fields, scene and children are not shown.")
    return shell(<div className="sk-own">{screen}</div>, "Display", { "data-face": face === "mono" ? undefined : face, "data-own": "" })
  }
  const empty = label == null && value == null && !status?.length && children == null && !fields?.length
  if (scene && empty && face === "mono" && SCENES.includes(scene)) return shell(<MonoScene scene={scene} cols={part.cols} rows={part.rows} />, "Display")
  if (scene && empty && face === "vector" && SCENES.includes(scene)) return shell(<React.Suspense fallback={null}><VectorScenes scene={scene} cols={part.cols} rows={part.rows} /></React.Suspense>, "Display", { "data-face": "vector" })
  if (scene && empty && (face === "vfd" || face === "lcd") && SCENES.includes(scene)) return shell(<React.Suspense fallback={null}><SegmentScene face={face} scene={scene} cols={part.cols} rows={part.rows} /></React.Suspense>, "Display", { "data-face": face })
  if (scene && empty && face === "glass" && SCENES.includes(scene)) return shell(<React.Suspense fallback={null}><GlassEdge tint={t as GlassTint} /><GlassScene scene={scene} cols={part.cols} rows={part.rows} /></React.Suspense>, "Display", { "data-face": "glass", "data-tint": t })
  if (empty && (face === "vfd" || face === "lcd" || face === "glass")) return shell(null, "Display, off", { "data-face": face })
  if (scene && !empty) warnOnce("a Display shows a readout or a scene, not both; with label, value or status it shows the readout.")
  if (face === "glass") {
    const said = [label, value, unit].filter((x) => typeof x === "string" || typeof x === "number").concat((status ?? []).filter((x) => x.on).map((x) => x.label)).join(" ")
    return (
      <div className={cn("sk sk-display", className)} {...part.attrs} data-face="glass" data-tint={t} data-tone={tone} data-flush={flush ? "" : undefined} data-lens={lens ? "" : undefined} style={{ ...part.style, ...style }}>
        <div className="sk-well"><div className="sk-body"><div className="sk-glass" role="group" aria-label={said || "Display"}>
          <React.Suspense fallback={null}><GlassEdge tint={t as GlassTint} /></React.Suspense>
          <GlassScreen cols={part.cols} rows={part.rows} label={label} value={value} unit={unit} status={status} />
        </div></div></div>
      </div>
    )
  }
  if (face === "vector" && empty) return shell(null, "Display, off", { "data-face": "vector" })
  if (face === "vector") {
    const said = [label, value, unit].filter((x) => typeof x === "string" || typeof x === "number").concat((status ?? []).filter((x) => x.on).map((x) => x.label)).join(" ")
    return (
      <div className={cn("sk sk-display", className)} {...part.attrs} data-face="vector" data-tone={tone} data-flush={flush ? "" : undefined} data-lens={lens ? "" : undefined} style={{ ...part.style, ...style }}>
        <div className="sk-well"><div className="sk-body"><div className="sk-glass" role="group" aria-label={said || "Display"}>
          <VectorSheet cols={part.cols} rows={part.rows} label={label} value={value} unit={unit} status={status} />
        </div></div></div>
      </div>
    )
  }
  if (face === "lcd") {
    const said = [label, value].filter((x) => typeof x === "string" || typeof x === "number").concat((status ?? []).filter((x) => x.on).map((x) => x.label)).join(", ")
    return (
      <div className={cn("sk sk-display", className)} {...part.attrs} data-face="lcd" data-tone={tone} data-tint={t === "amber" ? "amber" : undefined} data-flush={flush ? "" : undefined} data-lens={lens ? "" : undefined} style={{ ...part.style, ...style }}>
        <div className="sk-well"><div className="sk-body"><div className="sk-glass" role="group" aria-label={said || "Display"}>
          <Lcd cols={part.cols} rows={part.rows} label={label} value={value} status={status} />
        </div></div></div>
      </div>
    )
  }
  if (face === "vfd") {
    const said = fields?.length ? fields.map((f) => `${f.label} ${f.value}`).join(", ") : [label, value, unit].filter((x) => typeof x === "string" || typeof x === "number").join(" ")
    return (
      <div className={cn("sk sk-display", className)} {...part.attrs} data-face="vfd" data-tone={tone} data-tint={t} data-flush={flush ? "" : undefined} data-lens={lens ? "" : undefined} style={{ ...part.style, ...style }}>
        <div className="sk-well">
          <div className="sk-body">
            <div className="sk-glass" role="group" aria-label={said || "Display"}>
              <Vfd cols={part.cols} rows={part.rows} label={label} value={value} unit={unit} status={status} fields={fields} />
            </div>
          </div>
        </div>
      </div>
    )
  }
  /* mono with nothing to show: dark glass, as an empty vector is */
  if (empty) return shell(null, "Display, off")
  return (
    <div className={cn("sk sk-display", className)} {...part.attrs} data-tone={tone} data-tint={t === "amber" ? "amber" : undefined} data-flush={flush ? "" : undefined} data-lens={lens ? "" : undefined} data-gfx={children ? "" : undefined} style={{ ...part.style, ...style }}>
      <div className="sk-well">
        <div className="sk-body">
          <div className="sk-glass" role="group" aria-label={typeof label === "string" ? label : "Display"}><div className="sk-screen">
            <span className="sk-dlab">{dots(label)}</span>
            {children && <span className="sk-dgfx">{children}</span>}
            <span className="sk-dval" aria-label={typeof value === "string" ? value : undefined}>{dots(value)}{unit != null && <small>{unit}</small>}</span>
            {status && status.length > 0 && (
              <span className="sk-dside">
                {status.map((s) => (
                  <span key={s.label} className="sk-dstat">
                    {s.label}
                    <span className="sk-pip" data-tone={s.tone ?? "active"} data-on={s.on ? "" : undefined} />
                  </span>
                ))}
              </span>
            )}
          </div></div>
        </div>
      </div>
    </div>
  )
}

/* ---------------- vfd: seven-segment digits over their ghosted segments ----------------
   Our own glyphs: rounded bars in a 12x20 box, slanted 7 degrees. Every segment is drawn; the unlit ones at a tenth
   of the light, as a real readout shows them. The screen is an SVG at one hundred units to a cell. */
const SEG: Record<string, [number, number, number, number]> = {
  a: [2.4, 0.4, 7.2, 2.2], b: [9.4, 2.4, 2.2, 6.7], c: [9.4, 10.9, 2.2, 6.7], d: [2.4, 17.4, 7.2, 2.2],
  e: [0.4, 10.9, 2.2, 6.7], f: [0.4, 2.4, 2.2, 6.7], g: [2.4, 8.9, 7.2, 2.2],
}
const GLYPH: Record<string, string> = {
  "0": "abcdef", "1": "bc", "2": "abdeg", "3": "abcdg", "4": "bcfg", "5": "acdfg", "6": "acdefg", "7": "abc", "8": "abcdefg", "9": "abcdfg",
  "-": "g", " ": "", A: "abcefg", b: "cdefg", C: "adef", c: "deg", d: "bcdeg", E: "adefg", F: "aefg", H: "bcefg", h: "cefg", I: "bc", J: "bcde",
  L: "def", n: "ceg", o: "cdeg", P: "abefg", r: "eg", S: "acdfg", t: "defg", U: "bcdef", u: "cde", y: "bcdfg",
}
const ADV = 14.5, SMALL = 5
/** How wide a string of digits is, in units of a 20-unit-tall digit. */
const digitsWidth = (text: string) => [...text].reduce((w, ch) => w + (ch === ":" ? SMALL : ch === "." ? 0 : ADV), 0)
function Digits({ text, x, y, h, anchor = "start", className }: { text: string; x: number; y: number; h: number; anchor?: "start" | "end" | "middle"; className?: string }) {
  const s = h / 20, width = digitsWidth(text) * s
  let cx = anchor === "end" ? x - width : anchor === "middle" ? x - width / 2 : x
  const out: React.ReactNode[] = []
  ;[...text].forEach((ch, i) => {
    if (ch === ".") { out.push(<circle key={i} cx={cx - 1.6 * s} cy={y + 18.6 * s} r={1.3 * s} />); return }
    if (ch === ":") { out.push(<g key={i}><circle cx={cx + 2 * s} cy={y + 6.5 * s} r={1.2 * s} /><circle cx={cx + 1.2 * s} cy={y + 13.5 * s} r={1.2 * s} /></g>); cx += SMALL * s; return }
    if (!(ch in GLYPH)) warnOnce(`a vfd Display can't show "${ch}". It shows digits, - . : and the letters ${Object.keys(GLYPH).filter((k) => /[a-z]/i.test(k)).join(" ")}.`)
    const on = GLYPH[ch] ?? ""
    out.push(<g key={i} transform={`translate(${cx} ${y}) scale(${s}) skewX(-7)`}>{Object.entries(SEG).map(([k, [rx, ry, w, hh]]) => <rect key={k} x={rx} y={ry} width={w} height={hh} rx={1.1} className={on.includes(k) ? undefined : "sk-vfd-off"} />)}</g>)
    cx += ADV * s
  })
  return <g className={className}>{out}</g>
}

type Shape = "chip" | "strip" | "panel" | "portrait"
/** A screen's shape, from its cells: small and short, long and short, roughly square or wide, or taller than wide. */
const shapeOf = (c: number, r: number): Shape => (c <= 2.5 && r <= 1.25 ? "chip" : r <= 1.25 ? "strip" : r > c ? "portrait" : "panel")
const asText = (v: React.ReactNode) => (typeof v === "string" || typeof v === "number" ? String(v) : null)

type VfdInput = { cols: number; rows: number; label?: React.ReactNode; value?: React.ReactNode; unit?: React.ReactNode; status?: DisplayStatus[]; fields?: DisplayField[] }
function Vfd({ cols, rows, label, value, unit, status, fields }: VfdInput) {
  const W = cols * 100, H = rows * 100, pad = 16
  const words = status ?? [], sideW = words.length ? Math.max(...words.map((w) => w.label.length)) * 11 + 12 : 0
  const right = W - pad - sideW
  const printed = (x: number, y: number, text: React.ReactNode, anchor: "start" | "end" = "start", on = false, kind?: "label" | "unit") => <text className={kind === "unit" ? "sk-vfd-print sk-vfd-unit" : "sk-vfd-print"} data-on={on ? "" : undefined} data-label={kind === "label" ? "" : undefined} x={x} y={y} textAnchor={anchor}>{text}</text>
  const side = words.map((w, i) => <React.Fragment key={w.label}>{printed(W - pad, pad + 14 + i * Math.min(26, (H - 2 * pad) / Math.max(words.length, 1)), w.label, "end", !!w.on)}</React.Fragment>)
  if (fields?.length) {
    const fw = (right - pad) / fields.length
    return (
      <svg className="sk-vfd" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" aria-hidden>
        {fields.map((f, i) => {
          const x = pad + i * fw, h = Math.min(H - 2 * pad - 22, ((fw - 14) / Math.max(digitsWidth(f.value), 1)) * 20)
          return <g key={i}>{printed(x, pad + 12, f.label, "start", false, "label")}<Digits text={f.value} x={x} y={pad + 22} h={h} className="sk-vfd-value" /></g>
        })}
        {side}
      </svg>
    )
  }
  const v = asText(value) ?? "", u = asText(unit), lab = label != null
  const unitW = u ? u.length * 10 + 8 : 0, top = lab ? pad + 20 : pad
  const h = Math.min(H - top - pad, ((right - pad - unitW) / Math.max(digitsWidth(v), 1)) * 20)
  return (
    <svg className="sk-vfd" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" aria-hidden>
      {lab && printed(pad, pad + 12, label, "start", false, "label")}
      <Digits text={v} x={right - unitW} y={top + (H - top - pad - h) / 2} h={h} anchor="end" className="sk-vfd-value" />
      {u && printed(right, top + (H - top - pad + h) / 2, u, "end", true, "unit")}
      {side}
    </svg>
  )
}

/* ---------------- lcd: a segment counter with a sheet of icons round it ----------------
   Our own icons, each in a 24-unit box. Unlit, an icon shows faintly, as a segment LCD's unpowered artwork does; lit,
   it takes its status's tone, or its own: record alert, play and levels ok, and so on. */
/** The tone a glyph lights in when its status gives none: record alert, play and levels ok, and so on. */
const GLYPH_TONE: Partial<Record<GlyphName, Tone>> = { record: "alert", play: "ok", levels: "ok", stereo: "mode", ring: "active", swing: "mode", steps: "attention" }
/** Status items laid out as icons in a grid that fits a box, at as large a size as fits, in the order given. */
function IconGrid({ items, x, y, w, h }: { items: DisplayStatus[]; x: number; y: number; w: number; h: number }) {
  if (!items.length) return null
  let best = { c: 1, r: 1, size: 0 }
  for (let r = 1; r <= 4; r++) for (let c = 1; c <= 8; c++) {
    if (c * r < items.length) continue
    const size = Math.min(w / c, h / r) * 0.78
    if (size > best.size) best = { c, r, size: Math.min(size, 46) }
  }
  const cw = w / best.c, ch = h / best.r
  return <>{items.map((it, i) => {
    const ic = it.icon ? { d: GLYPHS[it.icon], tone: GLYPH_TONE[it.icon] } : undefined
    const gx = x + (i % best.c) * cw + (cw - best.size) / 2, gy = y + Math.floor(i / best.c) * ch + (ch - best.size) / 2
    /* a word with no icon is printed to fit its cell, not scaled like an icon */
    if (!ic) return <text key={it.label} className="sk-lcd-icon sk-lcd-word" data-on={it.on ? "" : undefined} data-tone={it.on ? it.tone : undefined} x={x + (i % best.c) * cw + cw / 2} y={gy + best.size * 0.66} textAnchor="middle" fontSize={Math.min(16, (cw * 0.9) / (it.label.length * 0.66))}>{it.label}</text>
    return (
      <g key={it.label} className="sk-lcd-icon" data-on={it.on ? "" : undefined} data-tone={it.on ? it.tone ?? ic.tone : undefined} transform={`translate(${gx} ${gy}) scale(${best.size / 24})`}>{ic.d}</g>
    )
  })}</>
}
type LcdInput = { cols: number; rows: number; label?: React.ReactNode; value?: React.ReactNode; status?: DisplayStatus[] }
/** The counter in segment digits with its label printed under it, and the icons round it: either side on a strip,
    below it on a panel or a tall screen, beside it on a chip. */
function LcdSheet({ cols, rows, label, value, status = [] }: LcdInput) {
  /* a panel three times as wide as it is tall reads as a strip */
  const W = cols * 100, H = rows * 100, s0 = shapeOf(cols, rows), shape = s0 === "panel" && cols / rows >= 3 ? "strip" : s0, v = asText(value) ?? "", cap = asText(label)
  const counter = (cx: number, cy: number, h: number) => {
    const hh = Math.min(h, ((W * (shape === "strip" ? 0.36 : shape === "chip" ? 0.6 : 0.8)) / Math.max(digitsWidth(v), 1)) * 20)
    return <><Digits text={v} x={cx} y={cy - hh / 2} h={hh} anchor="middle" className="sk-lcd-value" />{cap && <text className="sk-lcd-cap" x={cx} y={cy + hh / 2 + 18} textAnchor="middle">{cap}</text>}</>
  }
  const svg = (children: React.ReactNode) => <svg className="sk-lcd" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" aria-hidden>{children}</svg>
  if (shape === "chip") return svg(<><IconGrid items={status.slice(0, 1)} x={8} y={8} w={46} h={H - 16} />{counter(W * 0.6, H * 0.42, H * 0.42)}</>)
  if (shape === "strip") {
    const side = (W - W * 0.38) / 2, half = Math.ceil(status.length / 2)
    return svg(<><IconGrid items={status.slice(0, half)} x={10} y={10} w={side - 14} h={H - 20} />{counter(W / 2, H * 0.44, H * 0.48)}<IconGrid items={status.slice(half)} x={W - side + 4} y={10} w={side - 14} h={H - 20} /></>)
  }
  const top = shape === "portrait" ? H * 0.34 : H * 0.48
  return svg(<>{counter(W / 2, top * 0.44, Math.min(top * 0.56, W * 0.2))}<IconGrid items={status} x={12} y={top + 6} w={W - 24} h={H - top - 14} /></>)
}
function Lcd(p: LcdInput) { return <LcdSheet {...p} /> }

/* ---------------- vector: a colour OLED drawn in hairlines ----------------
   Pure black glass; lines a hair wide in the screen's ink; numbers in the numerals face; a few accent colours, each an
   emitted light like the tones. Motion is calm: counters run, and reels and discs turn slowly, never for reduced motion. */
/** The numerals face's advance, in ems: Major Mono Display sets every figure, colon and point at .74. Numbers are
    sized from it so they fit their width. */
const NUM = 0.74
type VectorInput = { cols: number; rows: number; label?: React.ReactNode; value?: React.ReactNode; unit?: React.ReactNode; status?: DisplayStatus[] }
/** A label printed small, the value in big numerals, its unit, and status as dots with their names along the top. */
function VectorSheet({ cols, rows, label, value, unit, status = [] }: VectorInput) {
  const W = cols * 100, H = rows * 100, pad = 16, v = asText(value) ?? "", u = asText(unit)
  /* status runs along the top from the right; if it would meet the label, it takes a row of its own under it */
  const dotsW = status.reduce((w, st) => w + st.label.length * 9.4 + 28, 0)
  const labelW = label != null ? (asText(label)?.length ?? 8) * 9.4 + 16 : 0
  const ownRow = status.length > 0 && label != null && pad + labelW > W - pad - dotsW
  const dy = ownRow ? 24 : 0
  /* the value fills what the label and status rows leave, and never runs past the width */
  const top = (label != null || status.length ? 26 : 0) + dy
  const size = Math.min(H - 2 * pad - top, (W - 2 * pad) / Math.max(v.length * NUM + (u ? u.length * 0.3 : 0), 1))
  let sx = W - pad
  const dots = [...status].reverse().map((st) => {
    const w = st.label.length * 9.4 + 28; sx -= w
    return <g key={st.label} data-tone={st.on ? st.tone ?? "active" : undefined}><circle cx={sx + 6} cy={pad + 6 + dy} r={5} className={st.on ? "sk-vec-dot" : "sk-vec-line sk-vec-dim"} /><text className="sk-vec-print" x={sx + 16} y={pad + 11 + dy}>{st.label}</text></g>
  })
  return (
    <svg className="sk-vec" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" aria-hidden>
      {label != null && <text className="sk-vec-print" x={pad} y={pad + 11}>{label}</text>}
      {dots}
      <text className="sk-vec-thin sk-vec-num sk-vec-value" x={pad} y={H - pad - size * 0.06} fontSize={size}>{v}{u && <tspan className="sk-vec-unit" fontSize={size * 0.32} dx={size * 0.12}>{u}</tspan>}</text>
    </svg>
  )
}

/* ---------------- glass: a TFT LCD with a soft gradient and widgets ----------------
   The glass is a sky gradient, light at the bottom; content sits on black rounded widgets, numbers in the numerals
   face and words in the face. The glass keeps
   the part's corner radius, so it stays concentric with the case. */
type GlassInput = { cols: number; rows: number; label?: React.ReactNode; value?: React.ReactNode; unit?: React.ReactNode; status?: DisplayStatus[] }
function GlassScreen(p: GlassInput) {
  const empty = p.label == null && p.value == null && !p.status?.length
  const W = p.cols * 100, H = p.rows * 100
  const wide = p.cols / p.rows >= 1.6
  const svg = (children: React.ReactNode) => (
    <svg className="sk-gls" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" aria-hidden>{children}</svg>
  )
  /* a widget: a black rounded card with a big value and a line under it */
  const card = (x: number, y: number, w: number, h: number, big: string, small?: string, unit?: string | null) => {
    const fs = Math.min(h * (small ? 0.46 : 0.56), w * 0.9 / Math.max(big.length * NUM + (unit ? unit.length * 0.3 : 0), 1))
    return <g>
      <rect x={x} y={y} width={w} height={h} rx={Math.min(w, h) * 0.26} className="sk-gls-card" />
      <text x={x + w / 2} y={y + h * (small ? 0.56 : 0.66)} textAnchor="middle" className="sk-gls-big sk-gls-value" fontSize={fs}>{big}{unit && <tspan fontSize={fs * 0.4} dx={fs * 0.1} className="sk-gls-unit">{unit}</tspan>}</text>
      {small && <text x={x + w / 2} y={y + h * 0.82} textAnchor="middle" className="sk-gls-date" fontSize={Math.min(h * 0.16, w * 0.09)}>{small}</text>}
    </g>
  }
  if (!empty) {
    const v = asText(p.value) ?? "", lab = asText(p.label) ?? undefined, st = p.status ?? []
    /* pills run left to right and wrap onto a new row while the glass has room below; any that still don't fit warn */
    const pills = (x: number, y: number, maxW: number) => {
      let px = x, py = y
      const out = st.map((s) => {
        const w = s.label.length * 9 + 22
        if (px + w > x + maxW && px > x) { px = x; py += 28 }
        if (px + w > x + maxW || py + 22 > H - 10) return null
        const g = <g key={s.label} data-tone={s.on ? s.tone ?? "active" : undefined}><rect x={px} y={py} width={w} height={22} rx={11} className={s.on ? "sk-gls-pill" : "sk-gls-pill-off"} /><text x={px + w / 2} y={py + 15} textAnchor="middle" className={s.on ? "sk-gls-pilltext" : "sk-gls-pilltext-off"}>{s.label}</text></g>
        px += w + 6
        return g
      })
      const lost = st.filter((_, i) => !out[i]).map((s) => s.label)
      if (lost.length) warnOnce(`a glass Display has no room for the status ${lost.join(", ")}, so ${lost.length > 1 ? "they don't" : "it doesn't"} show. Give it a larger span, or fewer or shorter labels.`)
      return out
    }
    if (wide) {
      const cw = st.length ? W * 0.5 : W - 24
      return svg(<>{card(12, 12, cw, H - 24, v, lab, asText(p.unit))}{pills(cw + 24, 16, W - cw - 36)}</>)
    }
    const ch = st.length ? H * 0.62 : H - 24
    return svg(<>{card(12, 12, W - 24, ch, v, lab, asText(p.unit))}{pills(12, ch + 22, W - 24)}</>)
  }
  return null
}
DEFAULT_SPANS.set(Display, "4x1")
