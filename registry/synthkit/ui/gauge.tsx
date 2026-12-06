"use client"
/* Gauge: a needle meter. A printed card under glass, set into the body, with a scale along an arc and a needle that
   swings across it to the value from a pivot below the window. It shows a value set elsewhere, such as the level of a
   sound; it doesn't take presses or drags. The needle moves on the shared spring, and its shadow on the card falls
   away from the sun. */
import * as React from "react"
import { caps, cn, usePart, useSpringVar, Pip, DEFAULT_SPANS, type PartProps, type Color } from "@/lib/synthkit"

/** How far the needle swings either side of upright, in degrees. */
const SWING = 50

/* The VU scale: −20 to +3 VU, each mark where its level falls on a scale even in voltage, so 0 VU stands at 71% of
   the swing and +3 at the end. Every mark has a tick; the printed figures leave out −7, −2 and −1, which crowd. */
const VU_MIN = -20, VU_MAX = 3
const VU_TICKS = [-20, -10, -7, -5, -3, -2, -1, 0, 1, 2, 3]
const VU_FIGURES = [-20, -10, -5, -3, 0, 3]
/** Where a level in VU stands, from 0 (the stop) to 1 (+3 VU). */
const vuAt = (db: number) => Math.min(1, Math.max(0, 10 ** (db / 20) / 10 ** (VU_MAX / 20)))

export type GaugeProps = Omit<PartProps, "silent"> & {
  /** Sets where the needle stands. On the vu scale it is in VU, from −20 to +3; on a scale of your own, from min to max. */
  value: number
  /** Sets the printed scale: "vu", or your own marks, printed evenly along the arc from min to max with a short tick
   *  between each pair. Default: vu. */
  scale?: "vu" | (string | number)[]
  /** Sets the value at the left end of a scale of your own. The vu scale runs from −20 to +3 and ignores it. Default: 0. */
  min?: number
  /** Sets the value at the right end of a scale of your own. Default: 100. */
  max?: number
  /** Prints a red band along the arc from this value to the right end, and the figures from it onward in red. Default: 0 on the vu scale, none on your own. */
  zone?: number
  /** Prints a name on the card under the scale, such as VU, L or R. */
  label?: string
  /** Lights the peak lamp in the card's top right corner, in the alert tone. Without it the lamp is unlit; set it
   *  yourself, such as while the level is over 0 VU. Default: false. */
  peak?: boolean
  /** Sets the card, as light (printed in black, the red band in Brick) or dark (printed in white, the band in
   *  Signal). Default: light. */
  glass?: "light" | "dark"
  /** Colours the needle, in any palette colour. Default: the print's colour. */
  pointerColor?: Color
  /** Names it for screen readers, such as "Left level". Default: Level. */
  "aria-label"?: string
  /** Sets what a screen reader hears as the value, such as "−3 VU". Default: the value held to the scale's ends, with VU to a tenth on the vu scale. */
  valueText?: string
  className?: string
  style?: React.CSSProperties
}

export function Gauge({ value, scale = "vu", min = 0, max = 100, zone, label, peak = false, glass = "light", pointerColor, material, finish, color, span, at, className, style, valueText, ...p }: GaugeProps) {
  const part = usePart({ material, finish, color, span, at }, "2x1", false, false, { name: "Gauge", min: "2x1" })
  const vu = scale === "vu"
  const lo = vu ? VU_MIN : min, hi = vu ? VU_MAX : max
  /** Where a value stands along the swing, from 0 to 1. */
  const pos = (v: number) => (vu ? vuAt(v) : Math.min(1, Math.max(0, (v - min) / (max - min || 1))))
  const ref = React.useRef<HTMLDivElement>(null)
  useSpringVar(ref, "--_g", pos(value))

  const deg = (f: number) => (f * 2 - 1) * SWING
  const marks = vu ? VU_TICKS.map((v) => ({ f: pos(v), big: VU_FIGURES.includes(v), text: VU_FIGURES.includes(v) ? String(Math.abs(v)) : undefined }))
    : scale.flatMap((m, i) => {
        const n = scale.length, f = n > 1 ? i / (n - 1) : 0.5
        const mark = { f, big: true, text: String(m) }
        return i < n - 1 ? [mark, { f: f + 0.5 / (n - 1), big: false, text: undefined }] : [mark]
      })
  /* a screen reader hears the value held to the scale: a level under −20 VU is read as −20 */
  const shown = Math.min(hi, Math.max(lo, value))
  const z = zone ?? (vu ? 0 : undefined)
  const zf = z == null ? undefined : pos(z)

  return (
    <div className={cn("sk sk-gauge", className)} {...part.attrs} data-glass={glass} role="meter" aria-label={p["aria-label"] ?? "Level"}
      aria-valuemin={lo} aria-valuemax={hi} aria-valuenow={shown} aria-valuetext={valueText ?? (vu ? `${Math.round(shown * 10) / 10} VU` : undefined)}
      style={{ ...part.style, ...(pointerColor ? { "--_gp": `var(--sk-${pointerColor})` } : {}), ...style } as React.CSSProperties}>
      <div className="sk-well">
        <div className="sk-body">
          <div ref={ref} className="sk-gauge-glass" aria-hidden="true">
            <span className="sk-gauge-arc" />
            {zf != null && zf < 1 && <span className="sk-gauge-zone" style={{ "--_z": `${deg(zf)}deg` } as React.CSSProperties} />}
            {marks.map((m, i) => (
              <React.Fragment key={i}>
                <i className="sk-gauge-tick" data-big={m.big ? "" : undefined} style={{ "--_a": `${deg(m.f)}deg` } as React.CSSProperties} />
                {m.text != null && <span className="sk-gauge-mark" data-zone={zf != null && m.f >= zf - 1e-6 ? "" : undefined} style={{ "--_a": `${deg(m.f)}deg` } as React.CSSProperties}><span>{m.text}</span></span>}
              </React.Fragment>
            ))}
            {vu && <><span className="sk-gauge-mark" data-end="low"><span>−</span></span><span className="sk-gauge-mark" data-end="high"><span>+</span></span></>}
            {label && <span className="sk-gauge-name">{caps(label)}</span>}
            <Pip tone="alert" on={peak} className="sk-gauge-peak" />
            <span className="sk-gauge-needles"><span className="sk-gauge-needle" /></span>
          </div>
        </div>
      </div>
    </div>
  )
}
DEFAULT_SPANS.set(Gauge, "2x1")
