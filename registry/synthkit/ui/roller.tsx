"use client"
/* Roller: a select built like a thumbwheel switch. A knurled satin-silver wheel stands proud of a slot; turning it rolls
   a printed drum past a small window beside it. Drag, scroll (once it has focus) or use the arrow keys: options click past one detent
   at a time, and each one it clicks onto is chosen there and then. role="slider" with aria-valuetext naming the option. */
import * as React from "react"
import { caps, cn, COLORS, sound, usePart, useControlled, useWheelTurn, PlacedBody as Body, useInCase, type Color, type PartProps, DEFAULT_SPANS } from "@/lib/synthkit"

const STEP = 52 // degrees between options on the drum
const WHEEL = 36 // degrees the knurled wheel turns per option
const SNAP = 0.82 // how hard the drum pulls to the nearest option while dragged: fixed, part of the Roller

const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/* The wheel's edge seen side-on through its slot: a cylinder in satin silver with a fine diamond knurl, lit from the
   sun. Each row is an angle on the cylinder, so the knurl rolls and foreshortens toward the edges. The reflection's
   bright band is where the reflected ray meets the sun, so it moves round the wheel as the sun does. */
function drawWheel(c: HTMLCanvasElement, deg: number, sun = 315) {
  const ctx = c.getContext("2d"); if (!ctx) return
  const W = c.width, H = c.height; if (!W || !H) return
  const img = ctx.createImageData(W, H), d = img.data
  /* knurl pitch (three and a half diamonds across the wheel), groove depth, and the satin finish: base tone, reflection, sheen */
  const R = H / 2, pitch = Math.max(6, W / 3.5), depth = 0.75, base = 0.34, envK = 0.5, spec = 0.4, rot = (deg * Math.PI) / 180
  const sr = (sun * Math.PI) / 180, L = [Math.sin(sr) * 0.77, -Math.cos(sr) * 0.77, 0.64], Ln = Math.hypot(...L); L[0] /= Ln; L[1] /= Ln; L[2] /= Ln
  const g = (x: number) => Math.pow(Math.min(1, Math.max(0, x)), 1 / 2.2) * 255
  /* the light leaving one point of the wheel, at x across and y down, in canvas pixels */
  const shade = (x: number, y: number) => {
    const ny = (y - R) / R, cz = Math.sqrt(Math.max(0, 1 - ny * ny)), th = Math.asin(Math.max(-1, Math.min(1, ny)))
    const v = (th - rot) * R, fade = Math.pow(cz, 1.15) * sm(0.02, 0.4, cz)
    const a = (x + v) / pitch, b = (x - v) / pitch, fa = a - Math.floor(a) - 0.5, fb = b - Math.floor(b) - 0.5
    let gu: number, gv: number
    if (Math.abs(fa) > Math.abs(fb)) { const s = Math.sign(fa); gu = s; gv = s } else { const s = Math.sign(fb); gu = s; gv = -s }
    let nx = -depth * gu * 0.7071, nyy = ny - depth * gv * 0.7071 * cz, nz = cz + depth * gv * 0.7071 * ny
    const m = Math.max(Math.abs(fa), Math.abs(fb)) * 2, ao = 1 - 0.55 * m * m * m * (depth / 1.25)
    const n = Math.hypot(nx, nyy, nz); nx /= n; nyy /= n; nz /= n
    const rz = 2 * nz * nz - 1, ry = 2 * nz * nyy, rx = 2 * nz * nx
    const toL = rx * L[0] + ry * L[1] + rz * L[2], sp = Math.max(0, toL), df = Math.max(0, nx * L[0] + nyy * L[1] + nz * L[2])
    const env = (base + 0.75 * envK * sm(-0.2, 0.9, toL)) * (0.55 + 0.45 * df)
    return (Math.pow(env, 1.4) * 1.15 + Math.pow(sp, 12) * spec + df * 0.05) * ao * fade
  }
  /* four samples a pixel, so the facets' edges are smooth rather than stepped */
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let col = (shade(x + 0.25, y + 0.25) + shade(x + 0.75, y + 0.25) + shade(x + 0.25, y + 0.75) + shade(x + 0.75, y + 0.75)) / 4
      // the wheel's two faces: a dark chamfer at each side of the slot
      if (x < 1 || x >= W - 1) col *= 0.35
      const i = (y * W + x) * 4, o = g(col); d[i] = o; d[i + 1] = o; d[i + 2] = Math.min(255, o * 1.03); d[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
}
export type RollerProps = PartProps & {
  /** Prints a label above the window, which is also its name for screen readers. */
  label: string
  /** Lists the options, in order. */
  options: string[]
  /** Sets the chosen option, when you control it. */
  value?: string
  /** Sets the option it starts on, when it controls itself. Default: the first. */
  defaultValue?: string
  /** Runs each time the wheel clicks onto an option, while you turn it too, with that option. */
  onValueChange?: (value: string) => void
  /** Sets it straight on the surface under it, with no panel: the window and the wheel's slot are cut into the case,
      and the label is printed on it. Default: false. */
  flush?: boolean
  /** Colours the printed drum behind the window, in any palette colour, with ink to match. Default: the part's own colour. */
  drum?: Color
  /** Locks it in place. Default: false. */
  disabled?: boolean
  className?: string
  style?: React.CSSProperties
}

export function Roller({ label, options, value: v, defaultValue, onValueChange, flush, drum, disabled, material, finish, color, span, at, silent: s0, className, style }: RollerProps) {
  /* Inside a Case it takes its cells (default 2x1); otherwise it sits in the page flow. */
  const placed = useInCase()
  const part = usePart({ material, finish, color, span, at, silent: s0 }, "2x1", false, !!flush, { name: "Roller", min: "2x1" })
  const silent = part.silent
  const [chosen, setChosen] = useControlled(v, defaultValue ?? options[0], onValueChange)
  const value = Math.max(0, options.indexOf(chosen))
  const [pos, setPos] = React.useState(value)
  const posRef = React.useRef(value)
  const raf = React.useRef(0)
  const drag = React.useRef<{ y: number; p: number } | null>(null)
  const el = React.useRef<HTMLDivElement>(null)
  const last = React.useRef(value)
  const n = options.length
  const lid = React.useId()
  const clamp = (p: number) => Math.min(n - 1, Math.max(0, p))
  const committed = React.useRef(value)
  const commit = (i: number) => { if (i !== committed.current) { committed.current = i; setChosen(options[i]) } }
  const set = (p: number) => {
    posRef.current = p; setPos(p)
    const r = Math.round(p)
    /* each detent it clicks onto while dragged is chosen at once, as a thumbwheel switch's contacts are */
    if (r !== last.current) { last.current = r; if (!silent) sound("tick"); if (drag.current) commit(r) }
  }
  const settle = (to: number) => {
    cancelAnimationFrame(raf.current)
    const step = () => {
      const p = posRef.current, d = to - p
      if (Math.abs(d) < 0.002) { set(to); return }
      set(p + d * 0.32); raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
    commit(to)
  }
  React.useEffect(() => { committed.current = value; if (!drag.current && value !== Math.round(posRef.current)) settle(value) }, [value])
  React.useEffect(() => () => cancelAnimationFrame(raf.current), [])
  /* the wheel turns it only while it has focus, one option per notch, as on Dial and Encoder (useWheelTurn) */
  useWheelTurn(el, (n) => settle(clamp(Math.round(posRef.current) - n)), undefined, disabled)
  const R = 0.62 // drum radius as a share of the window height
  const wheel = React.useRef<HTMLCanvasElement>(null)
  /* the sun's angle, read from --sk-sun where the wheel is drawn */
  const sunOf = () => { const s = wheel.current && parseFloat(getComputedStyle(wheel.current).getPropertyValue("--sk-sun")); return Number.isFinite(s) ? (s as number) : 315 }
  React.useEffect(() => {
    const c = wheel.current; if (!c) return
    const size = () => { const r = c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); drawWheel(c, -posRef.current * WHEEL, sunOf()) }
    const ro = new ResizeObserver(size); ro.observe(c)
    /* the sun can change from anywhere above (a <SynthKit sun>, a token, a slider); the canvas's transition on --sk-sun
       ends whenever it does, and the wheel is drawn again under the new sun */
    const resun = (e: TransitionEvent) => { if (e.propertyName === "--sk-sun") drawWheel(c, -posRef.current * WHEEL, sunOf()) }
    c.addEventListener("transitionend", resun)
    return () => { ro.disconnect(); c.removeEventListener("transitionend", resun) }
  }, [])
  React.useEffect(() => { if (wheel.current) drawWheel(wheel.current, -pos * WHEEL, sunOf()) }, [pos])
  return (
    <div className={cn("sk sk-roller", className)} {...part.attrs} data-placed={placed ? "" : undefined} data-flush={flush ? "" : undefined} data-drum={drum ? "" : undefined} data-disabled={disabled ? "" : undefined} style={{ ...(placed ? part.style : {}), ...(drum ? { "--_drum": `var(--sk-${drum})`, "--_drum-l": COLORS[drum].l } : {}), ...style } as React.CSSProperties}>
      <Body placed={placed}>
        <span className="sk-lab" id={lid}>{caps(label)}</span>
        <div className="sk-well">
          <div
            ref={el}
            className="sk-roll"
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled || undefined}
            aria-labelledby={lid}
            aria-valuemin={0} aria-valuemax={n - 1} aria-valuenow={value} aria-valuetext={options[value]}
            aria-orientation="vertical"
            onPointerDown={(e) => { if (e.button || disabled) return; cancelAnimationFrame(raf.current); el.current!.setPointerCapture(e.pointerId); drag.current = { y: e.clientY, p: Math.round(posRef.current) } }}
            onPointerMove={(e) => {
              const d = drag.current; if (!d) return
              const h = el.current!.clientHeight * R * (STEP * Math.PI / 180)
              const raw = clamp(d.p + (d.y - e.clientY) / h)
              set(raw + (Math.round(raw) - raw) * SNAP)
            }}
            onPointerUp={() => { if (!drag.current) return; drag.current = null; settle(Math.round(posRef.current)) }}
            onPointerCancel={() => { if (!drag.current) return; drag.current = null; settle(Math.round(posRef.current)) }}
            onKeyDown={(e) => {
              if (disabled) return
              const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>
              if (k[e.key]) { e.preventDefault(); settle(clamp(value + k[e.key])) }
              else if (e.key === "Home") { e.preventDefault(); settle(0) }
              else if (e.key === "End") { e.preventDefault(); settle(n - 1) }
            }}
          >
            <div className="sk-drum">
            {options.map((o, i) => {
              const a = (i - pos) * STEP
              if (Math.abs(a) > 85) return null
              const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180)
              return (
                <span key={o} className="sk-drum-item" data-on={Math.round(pos) === i ? "" : undefined} aria-hidden
                  style={{ transform: `translateY(calc(-50% + ${s * R * 100}cqh)) scaleY(${c.toFixed(3)})`, opacity: (0.25 + 0.75 * c * c).toFixed(3) }}>{o}</span>
              )
            })}
            <span className="sk-drum-lens" aria-hidden />
            </div>
            <span className="sk-roller-wheel" aria-hidden><canvas ref={wheel} /></span>
          </div>
        </div>
      </Body>
    </div>
  )
}
DEFAULT_SPANS.set(Roller, "2x1")
