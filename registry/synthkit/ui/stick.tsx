"use client"
/* Stick: a thumbstick. A round cap on a short stick in a round gate; push it any way and it tilts that way, and let go
   and it springs back to the centre. Seen from straight above, the cap moves off-centre in its gate and shows its wall
   toward the centre, as a fader cap does. Drag it, or hold the arrow keys. */
import * as React from "react"
import { caps, cn, usePart, useSpringReturn, capAttrs, type PartProps, type Color } from "@/lib/synthkit"

/** Where a Stick is pushed: x from -1 (left) to 1 (right), y from -1 (down) to 1 (up). */
export type StickValue = { x: number; y: number }

export type StickProps = PartProps & {
  /** Sets where it is pushed, when you control it. It still springs back when let go, so set this to the centre
   *  then. */
  value?: StickValue
  /** Runs as it moves and as it springs back to the centre, with the new position. */
  onValueChange?: (v: StickValue) => void
  /** Prints a label on the body under the gate, which is also its name for screen readers. With a label, the gate
   *  and cap scale by 1 − .16 / cols (84% at 1x1), as a Dial's knob does. */
  label?: string
  /** Colours the cap, in any palette colour. Default: a dark graphite, like rubber. */
  cap?: Color
  /** Drops the body, so the gate is cut straight into the surface under it and takes that surface. Without it, on
   *  the case outside a Pocket, it stands on a tile of its own material. Default: false. */
  flush?: boolean
  /** Locks it. Default: false. */
  disabled?: boolean
  className?: string
  style?: React.CSSProperties
  /** Names it for screen readers, when it has no label. */
  "aria-label"?: string
}

const ZERO: StickValue = { x: 0, y: 0 }
/** Keep a push inside the gate's circle. */
const inGate = ({ x, y }: StickValue): StickValue => { const m = Math.hypot(x, y); return m > 1 ? { x: x / m, y: y / m } : { x, y } }
const word = (n: number, neg: string, pos: string) => (Math.abs(n) < 0.005 ? "" : `${n < 0 ? neg : pos} ${Math.round(Math.abs(n) * 100)}`)

export function Stick({ value: vIn, onValueChange, label, cap = "carbon", flush, disabled, material, finish, color, span, at, silent, className, style, ...p }: StickProps) {
  const part = usePart({ material, finish, color, span, at, silent }, "1x1", true, flush, { name: "Stick", min: "1x1", tile: true })
  const [inner, setInner] = React.useState<StickValue>(ZERO)
  const v = vIn ?? inner
  const set = (n: StickValue) => { if (vIn === undefined) setInner(n); onValueChange?.(n) }
  const vRef = React.useRef(v); vRef.current = v
  const from = React.useRef(ZERO)
  const ret = useSpringReturn((k) => { const f = from.current, m = Math.hypot(f.x, f.y) || 1; set({ x: (f.x / m) * k, y: (f.y / m) * k }) })
  const el = React.useRef<HTMLDivElement>(null)
  const drag = React.useRef<{ cx: number; cy: number; r: number } | null>(null)
  const keys = React.useRef(new Set<string>())
  const release = () => { const c = vRef.current; from.current = c; ret.release(Math.hypot(c.x, c.y)) }
  const fromKeys = () => {
    const k = keys.current
    const x = (k.has("ArrowRight") ? 1 : 0) - (k.has("ArrowLeft") ? 1 : 0), y = (k.has("ArrowUp") ? 1 : 0) - (k.has("ArrowDown") ? 1 : 0)
    return inGate({ x, y })
  }
  const text = [word(v.x, "left", "right"), word(v.y, "down", "up")].filter(Boolean).join(", ") || "centre"
  return (
    <div className={cn("sk sk-stick", className)} {...part.attrs} data-flush={flush ? "" : undefined} data-disabled={disabled ? "" : undefined}
      style={{ ...part.style, ...capAttrs(cap, "body").style, "--_x": v.x.toFixed(4), "--_y": v.y.toFixed(4), ...style } as React.CSSProperties}>
      <div className="sk-well">
        <div className="sk-body">
          <div
            ref={el}
            className="sk-stick-gate"
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={p["aria-label"] ?? label}
            aria-disabled={disabled || undefined}
            aria-roledescription="thumbstick"
            aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.hypot(v.x, v.y) * 100)} aria-valuetext={text}
            onPointerDown={(e) => {
              if (e.button || disabled) return
              ret.hold(); el.current!.setPointerCapture(e.pointerId)
              const r = el.current!.getBoundingClientRect()
              /* the cap's travel: 22% of the cap, which is 84% of the well, so about 18.5% of the well's width either way */
              drag.current = { cx: e.clientX - v.x * r.width * 0.185, cy: e.clientY + v.y * r.width * 0.185, r: r.width * 0.185 }
            }}
            onPointerMove={(e) => { const d = drag.current; if (d) set(inGate({ x: (e.clientX - d.cx) / d.r, y: -(e.clientY - d.cy) / d.r })) }}
            onPointerUp={() => { if (drag.current) { drag.current = null; release() } }}
            onLostPointerCapture={() => { if (drag.current) { drag.current = null; release() } }}
            onKeyDown={(e) => {
              if (disabled || !e.key.startsWith("Arrow")) return
              e.preventDefault(); ret.hold(); keys.current.add(e.key); set(fromKeys())
            }}
            onKeyUp={(e) => {
              if (!keys.current.delete(e.key)) return
              if (keys.current.size) set(fromKeys()); else release()
            }}
            onBlur={() => { if (keys.current.size) { keys.current.clear(); release() } }}
          >
            <span className="sk-stick-cap" aria-hidden="true" />
          </div>
          {label && <span className="sk-lab">{caps(label)}</span>}
        </div>
      </div>
    </div>
  )
}
