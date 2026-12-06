"use client"
/* Wheel: a thumbwheel standing upright in a slot, as for pitch bend or modulation. Seen from straight above, only its
   rim shows: a ribbed band shaded as a cylinder by the sun, with a mark that rolls along the slot as it turns. It turns
   through a continuous range with no detents. With spring it is a pitch wheel: let go and it springs back to its
   centre. Without, it stays where it is left, like a mod wheel. Drag along it, scroll, or use the arrow keys.
   role="slider". */
import * as React from "react"
import { caps, useWheelTurn, cn, sound, usePart, useControlled, useSpringReturn, capAttrs, DEFAULT_SPANS, type PartProps, type Color } from "@/lib/synthkit"

const ARC = 70 // degrees of the rim showing through the slot, either side of the top
const TURN = 34 // degrees the wheel turns from its centre to either end of its range
const RIB = 9 // degrees between ribs

export type WheelProps = PartProps & {
  /** Sets the value, when you control it. */
  value?: number
  /** Sets the value it starts at, when it controls itself. Default: the centre with spring, min without. */
  defaultValue?: number
  /** Runs as it turns and as it springs back, with the new value. */
  onValueChange?: (v: number) => void
  /** Sets the low end of the range. Default: 0. */
  min?: number
  /** Sets the high end of the range. Default: 100. */
  max?: number
  /** Springs back to the centre of its range when let go, like a pitch wheel. The centre is printed beside the slot.
   *  Default: false. */
  spring?: boolean
  /** Sets which way it runs. The default span is 1x2 vertical and 2x1 horizontal. Default: vertical. */
  orientation?: "vertical" | "horizontal"
  /** Prints a label on the body, which is also its name for screen readers. */
  label?: string
  /** Colours the wheel, in any palette colour. Default: carbon. */
  cap?: Color
  /** Drops the body, so the slot is cut straight into the surface under it and takes that surface. Default: false. */
  flush?: boolean
  /** Locks it in place. Default: false. */
  disabled?: boolean
  className?: string
  style?: React.CSSProperties
  /** Names it for screen readers, when it has no label. */
  "aria-label"?: string
}

export function Wheel({ value: vIn, defaultValue, onValueChange, min = 0, max = 100, spring = false, orientation = "vertical", label, cap = "carbon", flush, disabled, material, finish, color, span, at, silent, className, style, ...p }: WheelProps) {
  const h = orientation === "horizontal"
  const part = usePart({ material, finish, color, span, at, silent }, h ? "2x1" : "1x2", false, flush, { name: "Wheel", min: h ? "2x1" : "1x2", tile: true })
  const mid = (min + max) / 2
  const [v, setV] = useControlled(vIn, defaultValue ?? (spring ? mid : min), onValueChange)
  const range = max - min || 1
  const clamp = (n: number) => Math.min(max, Math.max(min, n))
  const vRef = React.useRef(v); vRef.current = v
  const el = React.useRef<HTMLDivElement>(null)
  const drag = React.useRef<{ at: number; v: number } | null>(null)
  const held = React.useRef(false)
  /* let go of a sprung wheel: it returns to the centre on the one spring every part shares, and clicks into its detent */
  const ret = useSpringReturn((x) => setV(mid + x), () => { if (!part.silent) sound("tick") })
  const release = () => { held.current = false; if (spring) ret.release(vRef.current - mid) }
  const hold = () => { held.current = true; ret.hold() }

  /* how far the wheel has turned from its centre, and where its ribs and mark sit along the slot (-1 to 1) */
  const rot = ((v - mid) / range) * 2 * TURN
  const at1 = (deg: number) => Math.sin((deg * Math.PI) / 180) / Math.sin((ARC * Math.PI) / 180)
  const ribs: { p: number; c: number }[] = []
  const first = Math.ceil((-ARC - rot) / RIB), last = Math.floor((ARC - rot) / RIB)
  for (let i = first; i <= last; i++) { const a = i * RIB + rot; ribs.push({ p: at1(a), c: Math.cos((a * Math.PI) / 180) }) }
  const markA = rot, markOn = Math.abs(markA) < ARC

  /* drag: a pixel along the rim turns it as far as the rim moves under the finger at the top */
  const pos = (e: React.PointerEvent) => (h ? e.clientX : -e.clientY)
  const len = () => { const r = el.current!.getBoundingClientRect(); return h ? r.width : r.height }
  /* the scroll wheel turns it only while it has focus, 5% of the range a notch, and a sprung wheel springs back when the
     wheel stops (useWheelTurn, as on Dial and Encoder) */
  useWheelTurn(el, (n) => { hold(); setV(clamp(vRef.current + (n * range) / 20)) }, release, disabled)
  const name = p["aria-label"] ?? label
  return (
    <div className={cn("sk sk-wheel", className)} {...part.attrs} data-orientation={orientation} data-spring={spring ? "" : undefined} data-flush={flush ? "" : undefined} data-disabled={disabled ? "" : undefined}
      style={{ ...part.style, ...capAttrs(cap, "body").style, ...style } as React.CSSProperties}>
      <div className="sk-well">
        <div className="sk-body">
          {spring && <span className="sk-wheel-centre" aria-hidden="true"><i /><i /></span>}
          <div className="sk-wheel-slot">
            <div
              ref={el}
              className="sk-wheel-rim"
              role="slider"
              tabIndex={disabled ? -1 : 0}
              aria-label={name}
              aria-disabled={disabled || undefined}
              aria-orientation={orientation}
              aria-valuemin={min} aria-valuemax={max} aria-valuenow={Math.round(v)}
              onPointerDown={(e) => { if (e.button || disabled) return; hold(); el.current!.setPointerCapture(e.pointerId); drag.current = { at: pos(e), v: vRef.current } }}
              onPointerMove={(e) => {
                const d = drag.current; if (!d) return
                /* the rim's radius in pixels: the slot shows ARC degrees either side of the top */
                const R = len() / 2 / Math.sin((ARC * Math.PI) / 180)
                const deg = ((pos(e) - d.at) / R) * (180 / Math.PI)
                setV(clamp(d.v + (deg / (2 * TURN)) * range))
              }}
              onPointerUp={() => { if (!drag.current) return; drag.current = null; release() }}
              onLostPointerCapture={() => { if (drag.current) { drag.current = null; release() } }}
              onKeyDown={(e) => {
                if (disabled) return
                const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 4, PageDown: -4 } as Record<string, number>
                if (k[e.key]) { e.preventDefault(); hold(); setV(clamp(vRef.current + (k[e.key] * range) / 20)) }
                else if (e.key === "Home") { e.preventDefault(); hold(); setV(min) }
                else if (e.key === "End") { e.preventDefault(); hold(); setV(max) }
              }}
              onKeyUp={() => { if (held.current) release() }}
              onBlur={() => { if (held.current) release() }}
            >
              {ribs.map((r, i) => <i key={i} className="sk-wheel-rib" style={{ "--_p": r.p.toFixed(4), "--_c": r.c.toFixed(4) } as React.CSSProperties} />)}
              {markOn && <i className="sk-wheel-mark" style={{ "--_p": at1(markA).toFixed(4), "--_c": Math.cos((markA * Math.PI) / 180).toFixed(4) } as React.CSSProperties} />}
            </div>
          </div>
          {label && <span className="sk-lab">{caps(label)}</span>}
        </div>
      </div>
    </div>
  )
}
DEFAULT_SPANS.set(Wheel, (p) => (p.orientation === "horizontal" ? "2x1" : "1x2"))
