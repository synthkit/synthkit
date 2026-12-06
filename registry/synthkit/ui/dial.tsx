"use client"
/* Dial: a knob (knurled by default) on a body that turns through detents.
   role="slider". Drag around it (or up/down on the cap), scroll, arrows, Page Up/Down, Home/End. */
import * as React from "react"
import { caps, cn, usePart, useSpringVar, useControlled, useWheelTurn, useFlash, sound, KnobCap, capAttrs, warnOnce, type Knob, type Pointer, type KnobSize, type PartProps, type Color } from "@/lib/synthkit"

export type DialProps = PartProps & {
  /** Sets the value, when you control it. */
  value?: number
  /** Sets the value it starts at, when it controls itself. Default: the step nearest halfway. */
  defaultValue?: number
  /** Runs at each detent, with the new value. */
  onValueChange?: (v: number) => void
  /** Runs with the value when you let go, after each key press, and when the scroll wheel stops. */
  onValueCommit?: (v: number) => void
  /** Sets the low end of the range. */
  min?: number
  /** Sets the high end of the range. */
  max?: number
  /** Sets the size of one detent. Small steps share a click, so it clicks about once per 15° of turn (see
   *  Behaviour). */
  step?: number
  /** Prints a label in the corner, which is also its name for screen readers. A label shrinks the knob to 84% at 1x1
   *  and 92% at 2x2, so the scale clears it. On a flush dial, a label wider than the cell runs past it onto the case
   *  and warns only if it meets another part or the case's edge; on a body, it is cut at the body's edge. */
  label?: string
  /** Prints a unit after the value. */
  unit?: string
  /** Sets the knob style. Dial, Encoder and Selector share the same styles. */
  knob?: Knob
  /** Sets the mark that shows where it points, as line, dot, bar or none. A bar is a slot across the whole top.
   *  Default: the knob style's own, a line on knurl and cylinder, a dot on fluted, skirt and disc. The fin is its
   *  own pointer. */
  pointer?: Pointer
  /** Colours the pointer, like an insert in the knob, in any palette colour. Default: the knob's own ink. */
  pointerColor?: Color
  /** Sets how much of the body the knob fills, as small (a third of its width across), medium (half) or large
   *  (four-fifths), so on a 1x1 body about 0.35, 0.5 or 0.8 of a cell. A label shrinks it with the rest, and the
   *  fin is a little narrower at each size. A large knob covers the scale, so ticks don't show. Default: medium. */
  knobSize?: KnobSize
  /** Sets where the label prints, as corner (bottom left), bottom (centred under the knob) or top (centred over it).
   *  Default: corner. */
  labelAt?: "corner" | "bottom" | "top"
  /** Drops the body and the ring the knob turns in. The knob and its printing sit straight on the surface under it
   *  and take that surface. Default: false. */
  flush?: boolean
  /** Colours the knob, in any palette colour. See Accents on Materials and colour. Default: carbon, or metal on a
   *  dark body. */
  cap?: Color
  /** Prints the scale, a ring of fine marks that light up to the value as you turn. It has one mark per position up
   *  to 11 positions, otherwise one per tenth of the range. Default: false. */
  ticks?: boolean
  /** Locks it in place. Default: false. */
  disabled?: boolean
  className?: string
  style?: React.CSSProperties
  /** Names it for screen readers, when it has no label. */
  "aria-label"?: string
}

const SWEEP = 270
const MAGNET = 0.7
/** The click pitch every continuous turned part shares: a click about every 15° of turn. */
const CLICK = 15

export function Dial({ value, defaultValue, onValueChange, onValueCommit, min = 0, max = 100, step = 1, label, unit = "", knob = "knurl", pointer, pointerColor, knobSize = "medium", labelAt = "corner", flush, cap, ticks, disabled, material, finish, color, span, at, silent, className, style, ...props }: DialProps) {
  const part = usePart({ material, finish, color, span, at, silent }, "1x1", true, flush, { name: "Dial", min: "1x1", tile: true })
  const steps = Math.max(1, Math.round((max - min) / step))
  const toF = (v: number) => Math.min(1, Math.max(0, (v - min) / (max - min || 1)))
  const toV = (f: number) => { const d = (String(step).split(".")[1] || "").length; return +(min + Math.round(f * steps) * step).toFixed(d) }
  const [v, setV] = useControlled(value, defaultValue ?? toV(0.5), onValueChange)
  const f = toF(v)
  /* the value as of the last turn, ahead of the next render: wheel events can come faster than renders */
  const cur = React.useRef(v)
  cur.current = v
  const [tf, setTf] = React.useState<number | null>(null)
  const [active, setActive] = React.useState(false)
  const [showing, flash] = useFlash()
  const body = React.useRef<HTMLDivElement>(null)
  const drag = React.useRef<{ a: number; y: number; x0: number; y0: number; raw: number; start: number; moved: number; centre: boolean } | null>(null)
  /* Clicks sit on fixed values: every value when a step is 15° or more, otherwise every k-th value (k steps ≈ 15°),
     plus both end stops. Turning past one clicks once, however fast the turn. */
  const every = Math.max(1, Math.round(CLICK / (SWEEP / steps)))
  const clicks = (a: number, b: number) => {
    if (part.silent || a === b) return
    const lo = Math.min(a, b), hi = Math.max(a, b)
    for (let i = lo + 1; i <= hi; i++) { const j = a < b ? i : i - 1; if (j % every === 0 || j === steps || j === 0) { sound("tick"); return } }
  }

  useSpringVar(body, "--_f", tf ?? f)

  const commit = (fr: number, fire = true) => {
    const was = cur.current, nv = toV(Math.min(1, Math.max(0, fr)))
    if (nv !== was) { cur.current = nv; setV(nv); if (fire) clicks(Math.round(toF(was) * steps), Math.round(toF(nv) * steps)) }
    return nv
  }
  useWheelTurn(body, (n) => { commit(toF(cur.current) + n / steps); flash() }, () => onValueCommit?.(cur.current), disabled)
  /* the scale: a mark per position when there are 11 or fewer, else one at each tenth */
  const marks = steps <= 10 ? steps + 1 : 11
  const ang = (e: React.PointerEvent) => {
    const r = body.current!.getBoundingClientRect()
    return (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI
  }

  if (ticks && knobSize === "large") warnOnce("a large knob covers the scale, so ticks don't show with knobSize=\"large\".")
  const capped = capAttrs(cap ?? (part.shade === "dark" ? undefined : "carbon"), "metal")
  return (
    <div className={cn("sk sk-dial", className)} {...part.attrs} data-cap={capped["data-cap"]} data-knob-size={knobSize} data-label-at={labelAt} data-flush={flush ? "" : undefined} data-disabled={disabled ? "" : undefined} data-active={active ? "" : undefined} data-showing={showing ? "" : undefined} style={{ ...part.style, ...capped.style, ...(pointerColor ? { "--_mc": `var(--sk-${pointerColor})` } : {}), ...style } as React.CSSProperties}>
      <div className="sk-well">
        <div
          ref={body}
          className="sk-body"
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={props["aria-label"] ?? label ?? "Dial"}
          aria-valuemin={min} aria-valuemax={max} aria-valuenow={v} aria-valuetext={`${v}${unit}`}
          aria-disabled={disabled || undefined}
          style={{ "--_a": `calc(var(--_f, 0) * ${SWEEP}deg - ${SWEEP / 2}deg)` } as React.CSSProperties}
          onPointerDown={(e) => {
            if (e.button || disabled) return
            e.preventDefault(); body.current!.focus({ preventScroll: true }); body.current!.setPointerCapture(e.pointerId)
            const r = body.current!.getBoundingClientRect()
            drag.current = { a: ang(e), y: e.clientY, x0: e.clientX, y0: e.clientY, raw: f, start: v, moved: 0,
              centre: Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < r.width * 0.16 }
            setActive(true)
          }}
          onPointerMove={(e) => {
            const d = drag.current; if (!d) return
            d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.x0, e.clientY - d.y0)); if (d.moved < 3) return
            if (d.centre) { d.raw += (d.y - e.clientY) / 180; d.y = e.clientY }
            else { const a = ang(e); let da = a - d.a; if (da > 180) da -= 360; if (da < -180) da += 360; d.a = a; d.raw += da / SWEEP }
            d.raw = Math.min(1, Math.max(0, d.raw))
            const nv = commit(d.raw)
            setTf(d.raw + (toF(nv) - d.raw) * MAGNET)
          }}
          onPointerUp={() => {
            const d = drag.current; if (!d) return
            drag.current = null; setActive(false); setTf(null)
            if (v !== d.start) onValueCommit?.(v)
          }}
          onPointerCancel={() => { drag.current = null; setActive(false); setTf(null) }}
          onKeyDown={(e) => {
            const k = e.key, big = Math.max(1, Math.round(steps / 10)); let d = 0
            if (k === "ArrowUp" || k === "ArrowRight") d = 1
            else if (k === "ArrowDown" || k === "ArrowLeft") d = -1
            else if (k === "PageUp") d = big
            else if (k === "PageDown") d = -big
            else if (k === "Home") { e.preventDefault(); const nv = commit(0); flash(); onValueCommit?.(nv); return }
            else if (k === "End") { e.preventDefault(); const nv = commit(1); flash(); onValueCommit?.(nv); return }
            else return
            e.preventDefault(); const nv = commit(toF(cur.current) + d / steps); flash(); onValueCommit?.(nv)
          }}
        >
          {/* the scale: marks on a circle that shares the knob's centre, so it stays round it when a label moves the knob */}
          {ticks && <span className="sk-c sk-scale">{Array.from({ length: marks }, (_, i) => {
            const a = ((-SWEEP / 2 + (i * SWEEP) / (marks - 1)) * Math.PI) / 180
            return <span key={i} className="sk-tick" data-on={i <= Math.round(f * (marks - 1)) ? "" : undefined} style={{ "--_tx": Math.sin(a) / 2, "--_ty": -Math.cos(a) / 2 } as React.CSSProperties} />
          })}</span>}
          <span className="sk-c sk-ring" />
          <span className="sk-c sk-cast" />
          <KnobCap knob={knob} pointer={pointer} />
          <span className="sk-val" aria-hidden="true">{v}{unit}</span>
          {label && <span className="sk-lab">{caps(label)}</span>}
        </div>
      </div>
    </div>
  )
}
