"use client"
/* SlideRule: a slide-rule dial. A long window of printed scales, one band to a row, each with its name
   and its marks, and a pointer that travels across all of them to the value. It shows a value set elsewhere, such as
   by a Dial beside it; it doesn't take presses or drags. The pointer moves on the shared spring. */
import * as React from "react"
import { caps, cn, usePart, useSpringVar, DEFAULT_SPANS, type PartProps, type Color } from "@/lib/synthkit"

/** One band printed on the scale: its name, and the marks printed evenly across it, from the low end to the high. */
export type SlideRuleBand = { label: string; marks: (string | number)[] }

export type SlideRuleProps = Omit<PartProps, "silent"> & {
  /** Lists the bands printed on the scale, top to bottom, such as FM, MW and LW. Each band's name prints at its left, in a column as wide as the longest name and at least .36 of a cell; the scales start after it. */
  bands: SlideRuleBand[]
  /** Sets where the pointer stands, from min to max. */
  value: number
  /** Sets the value at the left end of the scale. Default: 0. */
  min?: number
  /** Sets the value at the right end of the scale. Default: 100. */
  max?: number
  /** Sets the glass, as dark (printed in white) or light (printed in black). Default: dark. */
  glass?: "dark" | "light"
  /** Colours the pointer, in any palette colour. Default: signal. */
  pointerColor?: Color
  /** Names it for screen readers, such as "Tuning". Default: Tuning. */
  "aria-label"?: string
  /** Sets what a screen reader hears as the value, such as "440 Hz". Default: the value. */
  valueText?: string
  className?: string
  style?: React.CSSProperties
}

export function SlideRule({ bands, value, min = 0, max = 100, glass = "dark", pointerColor = "signal", material, finish, color, span, at, className, style, valueText, ...p }: SlideRuleProps) {
  const part = usePart({ material, finish, color, span, at }, "4x1", false, false, { name: "SlideRule", min: "2x1" })
  const f = Math.min(1, Math.max(0, (value - min) / (max - min || 1)))
  const ref = React.useRef<HTMLDivElement>(null)
  useSpringVar(ref, "--_sr", f)
  return (
    <div className={cn("sk sk-slide-rule", className)} {...part.attrs} data-glass={glass} role="meter" aria-label={p["aria-label"] ?? "Tuning"}
      aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={valueText}
      style={{ ...part.style, "--_pc": `var(--sk-${pointerColor})`, ...style } as React.CSSProperties}>
      <div className="sk-well">
        <div className="sk-body">
          <div ref={ref} className="sk-sr-glass" style={{ "--_rows": bands.length } as React.CSSProperties}>
            {bands.map((b) => (
              <div key={b.label} className="sk-sr-band" aria-hidden="true">
                <span className="sk-sr-name">{caps(b.label)}</span>
                <span className="sk-sr-scale">
                  {b.marks.map((m, i) => {
                    const x = b.marks.length > 1 ? i / (b.marks.length - 1) : 0.5
                    return <span key={i} className="sk-sr-mark" style={{ "--_x": x } as React.CSSProperties}><i />{m}</span>
                  })}
                  {Array.from({ length: Math.max(0, (b.marks.length - 1) * 5 + 1) }, (_, i) => (
                    <i key={`t${i}`} className="sk-sr-tick" data-big={i % 5 === 0 ? "" : undefined} style={{ "--_x": i / ((b.marks.length - 1) * 5 || 1) } as React.CSSProperties} />
                  ))}
                </span>
              </div>
            ))}
            <span className="sk-sr-track" aria-hidden="true"><span className="sk-sr-pointer" /></span>
          </div>
        </div>
      </div>
    </div>
  )
}
DEFAULT_SPANS.set(SlideRule, "4x1")
