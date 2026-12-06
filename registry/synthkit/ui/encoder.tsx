"use client"
/* Encoder: a knob that turns for ever, with no end stops. It clicks 24 times a turn, and each click moves the value
   one step. With min and max it wraps: past the top it comes round to the bottom, so one value means one direction,
   such as a compass bearing. Without them it counts up and down with no limit. It only turns: it never presses.
   role="spinbutton". Drag around it (or up/down on the cap), scroll, arrows, Page Up/Down, Home/End. */
import * as React from "react"
import { caps, cn, usePart, useSpringVar, useControlled, useWheelTurn, useFlash, sound, KnobCap, capAttrs, warnOnce, type Knob, type Pointer, type KnobSize, type PartProps, type Color } from "@/lib/synthkit"

export type EncoderProps = PartProps & {
  /** Sets the value, when you control it. */
  value?: number
  /** Sets the value it starts at, when it controls itself. Default: min, or 0. */
  defaultValue?: number
  /** Runs at each click, with the new value. */
  onValueChange?: (v: number) => void
  /** Runs with the value when you let go, after each key press, and when the scroll wheel stops. */
  onValueCommit?: (v: number) => void
  /** Sets the bottom of the range. Set min and max together to make the value wrap, or leave both out to count
   *  without limit. */
  min?: number
  /** Sets the top of the range, where the value wraps back to min. It never equals max, so 0 to 360 in steps of 15
   *  runs from 0 to 345. */
  max?: number
  /** Sets how much one click changes the value. A full turn has 24 clicks. */
  step?: number
  /** Prints a label in the corner, which is also its name for screen readers. A label shrinks the knob to 84% at 1x1
   *  and 92% at 2x2, so the ring of marks clears it. On a flush encoder, a label wider than the cell runs past it onto the case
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
   *  and take that surface. Without it, on the case outside a Pocket, it stands on a tile of its own material.
   *  Default: false. */
  flush?: boolean
  /** Colours the knob, in any palette colour. See Accents on Materials and colour. Default: carbon, or metal on a
   *  dark body. */
  cap?: Color
  /** Prints a full ring of marks round the knob. The mark it points at lights as you turn it. Default: false. */
  ticks?: boolean
  /** Locks it in place. Default: false. */
  disabled?: boolean
  className?: string
  style?: React.CSSProperties
  /** Names it for screen readers, when it has no label. */
  "aria-label"?: string
}

/** Degrees the knob turns for one click: 24 clicks to a turn, the fine click every continuous turned part shares. */
const CLICK = 15
/** How hard the knob pulls to the nearest click while dragged: fixed, part of the Encoder. */
const MAGNET = 0.7
/** Marks in the printed ring. */
const MARKS = 12

export function Encoder({ value, defaultValue, onValueChange, onValueCommit, min, max, step = 1, label, unit = "", knob = "knurl", pointer, pointerColor, knobSize = "medium", labelAt = "corner", flush, cap, ticks, disabled, material, finish, color, span, at, silent, className, style, ...props }: EncoderProps) {
  const part = usePart({ material, finish, color, span, at, silent }, "1x1", true, flush, { name: "Encoder", min: "1x1", tile: true })
  const wraps = min != null && max != null
  const base = wraps ? min : 0
  /* how many clicks the range holds, when it wraps */
  const count = wraps ? Math.max(1, Math.round((max - min) / step)) : 0
  const places = (String(step).split(".")[1] || "").length
  const toV = (i: number) => +(base + (wraps ? ((i % count) + count) % count : i) * step).toFixed(places)
  const toI = (val: number) => Math.round((val - base) / step)
  const [v, setV] = useControlled(value, defaultValue ?? base, onValueChange)
  /* a render after each click, so when a controlled value is held where it is (the parent refuses the change), the
     knob goes back to it rather than counting on ahead of it */
  const [, rerender] = React.useReducer((x: number) => x + 1, 0)
  const [drawn, setDrawn] = React.useState<number | null>(null)
  const [active, setActive] = React.useState(false)
  const [showing, flash] = useFlash()
  const body = React.useRef<HTMLDivElement>(null)
  /* the value as of the last turn, ahead of the next render */
  const cur = React.useRef(v)
  cur.current = v
  const drag = React.useRef<{ a: number; y: number; x0: number; y0: number; raw: number; start: number; moved: number; centre: boolean } | null>(null)

  /* How far the knob has turned, in clicks, never wrapped: when the value wraps or is set from outside, the knob
     takes the short way round to it. */
  const turned = React.useRef(toI(v))
  const i = toI(v)
  if (wraps) { let d = (((i - turned.current) % count) + count) % count; if (d > count / 2) d -= count; turned.current += d }
  else turned.current = i

  useSpringVar(body, "--_f", drawn ?? turned.current)

  const turnTo = (n: number) => {
    if (n === turned.current) return v
    const nv = toV(n)
    turned.current = n
    cur.current = nv
    setV(nv)
    rerender()
    if (!part.silent) sound("tick")
    return nv
  }
  useWheelTurn(body, (n) => { turnTo(turned.current + n); flash() }, () => onValueCommit?.(cur.current), disabled)
  const ang = (e: React.PointerEvent) => {
    const r = body.current!.getBoundingClientRect()
    return (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI
  }
  /* the mark the knob points at */
  const lit = (((Math.round((turned.current * CLICK) / (360 / MARKS)) % MARKS) + MARKS) % MARKS)

  if (ticks && knobSize === "large") warnOnce("a large knob covers the scale, so ticks don't show with knobSize=\"large\".")
  const capped = capAttrs(cap ?? (part.shade === "dark" ? undefined : "carbon"), "metal")
  return (
    <div className={cn("sk sk-dial sk-encoder", className)} {...part.attrs} data-cap={capped["data-cap"]} data-knob-size={knobSize} data-label-at={labelAt} data-flush={flush ? "" : undefined} data-disabled={disabled ? "" : undefined} data-active={active ? "" : undefined} data-showing={showing ? "" : undefined} style={{ ...part.style, ...capped.style, ...(pointerColor ? { "--_mc": `var(--sk-${pointerColor})` } : {}), ...style } as React.CSSProperties}>
      <div className="sk-well">
        <div
          ref={body}
          className="sk-body"
          role="spinbutton"
          tabIndex={disabled ? -1 : 0}
          aria-label={props["aria-label"] ?? label ?? "Encoder"}
          aria-valuemin={wraps ? min : undefined} aria-valuemax={wraps ? toV(count - 1) : undefined} aria-valuenow={v} aria-valuetext={`${v}${unit}`}
          aria-disabled={disabled || undefined}
          style={{ "--_a": `calc(var(--_f, 0) * ${CLICK}deg)` } as React.CSSProperties}
          onPointerDown={(e) => {
            if (e.button || disabled) return
            e.preventDefault(); body.current!.focus({ preventScroll: true }); body.current!.setPointerCapture(e.pointerId)
            const r = body.current!.getBoundingClientRect()
            drag.current = { a: ang(e), y: e.clientY, x0: e.clientX, y0: e.clientY, raw: turned.current, start: v, moved: 0,
              centre: Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < r.width * 0.16 }
            setActive(true)
          }}
          onPointerMove={(e) => {
            const d = drag.current; if (!d) return
            d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.x0, e.clientY - d.y0)); if (d.moved < 3) return
            if (d.centre) { d.raw += (d.y - e.clientY) / 12; d.y = e.clientY }
            else { const a = ang(e); let da = a - d.a; if (da > 180) da -= 360; if (da < -180) da += 360; d.a = a; d.raw += da / CLICK }
            const n = Math.round(d.raw)
            turnTo(n)
            setDrawn(d.raw + (n - d.raw) * MAGNET)
          }}
          onPointerUp={() => {
            const d = drag.current; if (!d) return
            drag.current = null; setActive(false); setDrawn(null)
            if (v !== d.start) onValueCommit?.(v)
          }}
          onPointerCancel={() => { drag.current = null; setActive(false); setDrawn(null) }}
          onKeyDown={(e) => {
            const k = e.key; let d = 0
            if (k === "ArrowUp" || k === "ArrowRight") d = 1
            else if (k === "ArrowDown" || k === "ArrowLeft") d = -1
            else if (k === "PageUp") d = 3
            else if (k === "PageDown") d = -3
            /* Home and End go to the bottom and the top of a range, the short way round */
            else if (wraps && (k === "Home" || k === "End")) { e.preventDefault(); let n = turned.current - i + (k === "Home" ? 0 : count - 1); if (n - turned.current > count / 2) n -= count; else if (turned.current - n > count / 2) n += count; const nv = turnTo(n); flash(); onValueCommit?.(nv); return }
            else return
            e.preventDefault(); const nv = turnTo(turned.current + d); flash(); onValueCommit?.(nv)
          }}
        >
          {/* the ring: marks on a circle that shares the knob's centre, so it stays round it when a label moves the knob */}
          {ticks && <span className="sk-c sk-scale">{Array.from({ length: MARKS }, (_, n) => {
            const a = (n * (360 / MARKS) * Math.PI) / 180
            return <span key={n} className="sk-tick" data-on={n === lit ? "" : undefined} style={{ "--_tx": Math.sin(a) / 2, "--_ty": -Math.cos(a) / 2 } as React.CSSProperties} />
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
