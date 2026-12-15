"use client"
/* Fader: a gripped cap on a stem, running in a slot cut through the body, with a printed scale.
   It stops at each step: 11 positions by default (set step for more or fewer), with a mark at each stop when there are
   20 or fewer. The index line lights while the cap is held or has focus. Radix Slider: drag the cap, click the slot to
   jump, arrows, Home/End; Page Up/Down and Shift+arrow move a fifth of the range. */
import * as React from "react"
import { Slider as SliderPrimitive } from "radix-ui"
import { caps, cn, usePart, useDetentSound, useControlled, useSpringReturn, useFlash, capAttrs, type PartProps, type Color, DEFAULT_SPANS } from "@/lib/synthkit"

type Base = PartProps & {
  /** Sets the value, when you control it. */
  value?: number
  /** Sets the value it starts at, when it controls itself. Default: the stop nearest halfway. */
  defaultValue?: number
  /** Runs as it moves, with the new value. */
  onValueChange?: (v: number) => void
  /** Runs with the value when you let go and after each key press. */
  onValueCommit?: (v: number) => void
  /** Sets the low end of the range. Default: 0. */
  min?: number
  /** Sets the high end of the range. Default: 100. */
  max?: number
  /** Sets the size of one step. The cap stops at each one. Default: a tenth of the range. */
  step?: number
  /** Locks it in place. Default: false. */
  disabled?: boolean
  className?: string
  style?: React.CSSProperties
  /** Names it for screen readers, when it has no label. */
  "aria-label"?: string
}

function useSliderValue(p: Base, silent: boolean) {
  const min = p.min ?? 0, max = p.max ?? 100
  const step = p.step ?? (max - min) / 10
  /* a value on the nearest stop, counted from min */
  const snap = (x: number) => +(min + Math.round((x - min) / step) * step).toFixed(4)
  const [v, setV] = useControlled(p.value, p.defaultValue ?? snap((min + max) / 2), p.onValueChange)
  const tick = useDetentSound(silent, "ratchet", 0.04, 45)
  const change = ([n]: number[]) => { setV(n); tick((n - min) / (max - min || 1)) }
  return { v, setV, min, max, step, snap, change }
}

export type FaderProps = Base & {
  /** Sets which way it runs. The default span is 1x3 vertical and 3x1 horizontal. */
  orientation?: "vertical" | "horizontal"
  /** Prints a label on the body, which is also its name for screen readers. */
  label?: string
  /** Sets the unit shown after the value while you move it, such as "dB". */
  unit?: string
  /** Sets the printed scale, as full (a mark at each stop) or center (one line across the middle). Past 20 stops,
   *  full marks each tenth of the range. Default: full. */
  scale?: "full" | "center"
  /** Colours the cap you grab, in any palette colour. Default: the fader's colour. */
  cap?: Color
  /** Drops the body, so the slot is cut and the scale printed straight on the surface under it and takes that
   *  surface. Default: false. */
  flush?: boolean
  /** Springs back to the centre of its range when let go, like a centre-return lever. Pair it with scale="center".
   *  Default: false. */
  spring?: boolean
}

export function Fader({ orientation = "vertical", label, unit = "", scale = "full", cap, flush, spring = false, material, finish, color, span, at, silent, className, style, ...p }: FaderProps) {
  const h = orientation === "horizontal"
  const part = usePart({ material, finish, color, span, at, silent }, h ? "3x1" : "1x3", false, flush, { name: "Fader", min: h ? "2x1" : "1x2", tile: true })
  const { v, setV, min, max, step, snap, change } = useSliderValue(p, part.silent)
  const [active, setActive] = React.useState(false)
  const [showing, flash] = useFlash()
  /* a sprung fader returns to the centre on the one shared spring when let go */
  const mid = (min + max) / 2
  const vRef = React.useRef(v); vRef.current = v
  const ret = useSpringReturn((x) => setV(mid + x), () => p.onValueCommit?.(mid))
  const letGo = () => { setActive(false); if (spring) ret.release(vRef.current - mid) }
  /* the scale: a mark at each stop when there are 20 or fewer, else one at each tenth */
  const stops = Math.max(1, Math.round((max - min) / step))
  const marks = stops <= 20 ? stops : 10
  /* the value shown: to the nearest stop, so a fader springing back doesn't print the values it passes through */
  const shown = snap(v)
  return (
    <div className={cn("sk sk-fader", className)} {...part.attrs} data-orientation={orientation} data-scale={scale} data-flush={flush ? "" : undefined} data-cap={capAttrs(cap, "body")["data-cap"]} data-disabled={p.disabled ? "" : undefined} data-active={active ? "" : undefined} data-showing={showing ? "" : undefined} style={{ ...part.style, ...capAttrs(cap, "body").style, "--_fv": (v - min) / (max - min || 1), ...style } as React.CSSProperties}>
      <div className="sk-well">
        <div className="sk-body">
          <div className="sk-ticks" style={{ inset: 0 }} aria-hidden="true">
            {scale === "center" ? <i data-center="" /> : Array.from({ length: marks + 1 }, (_, i) => i).flatMap((i) => [0, 1].map((s) => <i key={`${i}${s}`} data-big={i === 0 || i === marks || i * 2 === marks ? "" : undefined}
              style={{ "--_x": `${10 + (80 * i) / marks}%`, "--_y": 1 - i / marks } as React.CSSProperties} />))}
          </div>
          <SliderPrimitive.Root
            className="sk-root"
            orientation={orientation}
            value={[v]} min={min} max={max} step={step} disabled={p.disabled}
            onValueChange={change}
            /* a sprung fader reports once, at the centre, when it has sprung back (useSpringReturn) */
            onValueCommit={([n]) => { if (!spring) p.onValueCommit?.(n) }}
            onPointerDown={() => { ret.hold(); setActive(true) }}
            onPointerUp={letGo}
            onLostPointerCapture={letGo}
            onKeyDown={(e) => {
              ret.hold()
              if (/^(Arrow|Page|Home|End)/.test(e.key)) flash()
              /* Page Up/Down and Shift+arrow move a fifth of the range in whole steps, as a Ribbon's page keys do */
              const dir = e.key === "PageUp" ? 1 : e.key === "PageDown" ? -1 : e.shiftKey ? ({ ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 } as Record<string, number>)[e.key] : 0
              if (!dir || p.disabled) return
              e.preventDefault()
              const jump = Math.max(1, Math.round((max - min) / 5 / step)) * step
              const n = Math.min(max, Math.max(min, snap(vRef.current + dir * jump)))
              if (n === vRef.current) return
              change([n])
              if (!spring) p.onValueCommit?.(n)
            }}
            onKeyUp={() => { if (spring) ret.release(vRef.current - mid) }}
          >
            <SliderPrimitive.Track className="sk-groove" />
            <SliderPrimitive.Thumb className="sk-thumb" aria-label={p["aria-label"] ?? label} aria-valuetext={`${shown}${unit}`} />
          </SliderPrimitive.Root>
          <span className="sk-val" aria-hidden="true">{shown}{unit}</span>
          {label && <span className="sk-lab">{caps(label)}</span>}
        </div>
      </div>
    </div>
  )
}
DEFAULT_SPANS.set(Fader, (p) => (p.orientation === "horizontal" ? "3x1" : "1x3"))
