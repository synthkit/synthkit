"use client"
/* Selector: a few named positions around a knob (a fin grip by default), with hard detents (the manettino).
   A Radix RadioGroup: every position is a radio you can click or reach with the arrows; the knob can also be dragged round. */
import * as React from "react"
import { RadioGroup } from "radix-ui"
import { caps, cn, usePart, useSpringVar, useControlled, sound, KnobCap, capAttrs, type Knob, type PartProps, type Tone, type Color, DEFAULT_SPANS } from "@/lib/synthkit"

export type SelectorOption = string | { value: string; label?: string; tone?: Tone }

export type SelectorProps = PartProps & {
  /** Lists two to six positions. Each can light in its own tone. */
  options: SelectorOption[]
  /** Sets the chosen position, when you control it. */
  value?: string
  /** Sets the position it starts on, when it controls itself. Default: the first. */
  defaultValue?: string
  /** Runs at each new position, with that position. */
  onValueChange?: (v: string) => void
  /** Prints a label, which is also the group's name for screen readers. labelAt says where. On a flush selector, a
   *  label wider than the part runs past it onto the case and warns only if it meets another part or the case's edge;
   *  on a body, it is cut at the body's edge. */
  label?: string
  /** Sets where the label prints, as corner (bottom left), bottom (centred under the knob) or top (centred over it).
   *  With top, the knob and its positions move down by the label's height to clear it. Default: corner. */
  labelAt?: "corner" | "bottom" | "top"
  /** Sets the knob style. Dial, Encoder and Selector share the same styles. */
  knob?: Knob
  /** Drops the body. The knob and its printing sit straight on the surface under it and take that surface. Default:
   *  false. */
  flush?: boolean
  /** Colours the knob, in any palette colour. See Accents on Materials and colour. Default: carbon, or metal on a
   *  dark body. */
  cap?: Color
  /** Locks it in place. Default: false. */
  disabled?: boolean
  className?: string
  style?: React.CSSProperties
  /** Names the group for screen readers, when it has no label. */
  "aria-label"?: string
}

const SIG: Record<Tone, string> = { active: "var(--sk-active)", alert: "var(--sk-alert)", attention: "var(--sk-attention)", mode: "var(--sk-mode)", ok: "var(--sk-ok)", plain: "var(--sk-plain)" }

export function Selector({ options, value, defaultValue, onValueChange, label, labelAt = "corner", knob = "fin", flush, cap, disabled, material, finish, color, span, at, silent, className, style, ...props }: SelectorProps) {
  const opts = options.map((o) => (typeof o === "string" ? { value: o, label: o } : { label: o.value, ...o }))
  const n = opts.length
  const part = usePart({ material, finish, color, span, at, silent }, "3x3", true, flush, { name: "Selector", min: "2x2", tile: true })
  const [v, setV] = useControlled(value, defaultValue ?? opts[0]?.value, onValueChange)
  const idx = Math.max(0, opts.findIndex((o) => o.value === v))
  const sweep = Math.min(230, (n - 1) * 46)
  const body = React.useRef<HTMLDivElement>(null)
  const [raw, setRaw] = React.useState<number | null>(null)
  const drag = React.useRef<{ a: number; raw: number } | null>(null)
  const frac = (i: number) => (n > 1 ? i / (n - 1) : 0.5)
  useSpringVar(body, "--_f", raw ?? frac(idx), { weight: "light" })

  const choose = (i: number) => {
    const o = opts[Math.min(n - 1, Math.max(0, i))]
    if (o.value !== v) { setV(o.value); if (!part.silent) sound("clunk") }
  }
  const ang = (e: React.PointerEvent) => {
    /* round the knob's own centre, which a label over it moves down */
    const r = (body.current!.querySelector(".sk-kn") ?? body.current!).getBoundingClientRect()
    return (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI
  }
  const hc = SIG[opts[idx]?.tone as Tone] ?? "var(--sk-ink)"

  const capped = capAttrs(cap ?? (part.shade === "dark" ? undefined : "carbon"), "metal")
  return (
    <div className={cn("sk sk-selector", className)} {...part.attrs} data-cap={capped["data-cap"]} data-label-at={labelAt} data-flush={flush ? "" : undefined} style={{ ...part.style, ...capped.style, ...style }}>
      <div className="sk-well">
        <RadioGroup.Root
          ref={body}
          className="sk-body"
          value={v}
          disabled={disabled}
          onValueChange={(nv) => { setV(nv); if (!part.silent) sound("clunk") }}
          aria-label={props["aria-label"] ?? label}
          style={{ "--_a": `calc(var(--_f, 0) * ${sweep}deg - ${sweep / 2}deg)`, "--_hc": hc } as React.CSSProperties}
          onPointerDown={(e) => {
            if (e.button || disabled || (e.target as HTMLElement).closest(".sk-pos")) return
            e.preventDefault(); body.current!.setPointerCapture(e.pointerId)
            drag.current = { a: ang(e), raw: frac(idx) }
          }}
          onPointerMove={(e) => {
            const d = drag.current; if (!d) return
            const a = ang(e); let da = a - d.a; if (da > 180) da -= 360; if (da < -180) da += 360; d.a = a
            d.raw = Math.min(1, Math.max(0, d.raw + da / (sweep || 1)))
            const i = Math.round(d.raw * (n - 1)); choose(i)
            setRaw(d.raw + (frac(i) - d.raw) * 0.93)
          }}
          /* The keys turn the knob: an arrow chooses the next position and stops at the ends, as a rotary switch does
             (no wrap), and Home and End go to the first and last. Handled here, before Radix, so the first arrow
             after a click chooses too, not just moves focus. */
          onKeyDownCapture={(e) => {
            const step = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key]
            const to = step != null ? idx + step : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null
            if (to == null) return
            e.preventDefault(); e.stopPropagation()
            if (disabled) return
            const i = Math.min(n - 1, Math.max(0, to)); choose(i)
            body.current?.querySelectorAll<HTMLElement>("[role=radio]")[i]?.focus()
          }}
          onPointerUp={() => { drag.current = null; setRaw(null) }}
          onPointerCancel={() => { drag.current = null; setRaw(null) }}
        >
          <span className="sk-c sk-ring" />
          <span className="sk-c sk-cast" />
          {opts.map((o, i) => {
            const a = ((-sweep / 2 + i * (sweep / Math.max(1, n - 1))) * Math.PI) / 180, sx = Math.sin(a)
            return (
              <React.Fragment key={o.value}>
                <span className="sk-notch" data-on={i === idx ? "" : undefined} style={{ left: `${50 + 28 * sx}%`, top: `calc(${50 - 28 * Math.cos(a)}% + var(--_oy, 0px))`, rotate: `${(a * 180) / Math.PI}deg` }} />
                <RadioGroup.Item value={o.value} className="sk-pos" style={{ left: `${50 + 35 * sx}%`, top: `calc(${50 - 37 * Math.cos(a)}% + var(--_oy, 0px))`, translate: `${-50 + sx * 45}% -50%` }}>
                  {caps(o.label)}
                </RadioGroup.Item>
              </React.Fragment>
            )
          })}
          <KnobCap knob={knob} />
          {label && <span className="sk-lab">{caps(label)}</span>}
        </RadioGroup.Root>
      </div>
    </div>
  )
}
DEFAULT_SPANS.set(Selector, "3x3")
