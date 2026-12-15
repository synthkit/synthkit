"use client"
/* Meter: progress drawn in pixels on a small dot-matrix screen, like the level bar on a sampler.
   The bar fills whole pixel columns; the readout prints the percentage in pixel type.
   indeterminate: a short block of pixels steps back and forth (holds still under prefers-reduced-motion). */
import * as React from "react"
import { caps, cn, usePart, PlacedBody as Body, useInCase, type PartProps, type Tone, DEFAULT_SPANS } from "@/lib/synthkit"

export type MeterProps = PartProps & {
  /** Prints a label above the screen, which is also its name for screen readers. */
  label: string
  /** Sets the progress, from min to max. Default: min. */
  value?: number
  /** Sets the low end of the range. Default: 0. */
  min?: number
  /** Sets the high end of the range. Default: 100. */
  max?: number
  /** Sets the colour of the lit pixels. Default: "active". */
  tone?: Tone
  /** Shows a task of unknown length, as a short block of pixels stepping back and forth. It holds still when the
   *  system asks for reduced motion. Default: false. */
  indeterminate?: boolean
  /** Prints the percentage on the screen. Default: true. */
  readout?: boolean
  className?: string
  style?: React.CSSProperties
}

export function Meter({ label, value, min = 0, max = 100, tone = "active", indeterminate, readout = true, material, finish, color, span, at, silent, className, style }: MeterProps) {
  /* Inside a Case it takes its cells (default 2x1); otherwise it sits in the page flow. */
  const placed = useInCase()
  const part = usePart({ material, finish, color, span, at, silent }, "2x1", false, false, { name: "Meter", min: "2x1" })
  const v = Math.min(1, Math.max(0, ((value ?? min) - min) / (max - min || 1)))
  const pct = Math.round(v * 100)
  return (
    <div className={cn("sk sk-meter", className)} {...part.attrs} data-placed={placed ? "" : undefined} style={placed ? { ...part.style, ...style } : style} data-tone={tone} data-indeterminate={indeterminate ? "" : undefined}>
      <Body placed={placed}>
        <span className="sk-lab">{caps(label)}</span>
        <div className="sk-well" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={indeterminate ? undefined : pct} aria-valuetext={indeterminate ? undefined : max - min !== 100 || min !== 0 ? `${value ?? min} of ${max}` : `${pct}%`}>
          <div className="sk-mscreen">
            <div className="sk-mbar" style={{ "--_v": v } as React.CSSProperties}><i /></div>
            {readout && <span className="sk-mread" aria-hidden>{indeterminate ? "--" : <>{pct}<small>%</small></>}</span>}
          </div>
        </div>
      </Body>
    </div>
  )
}
DEFAULT_SPANS.set(Meter, "2x1")
