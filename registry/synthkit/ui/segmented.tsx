"use client"
/* Segmented: a row of real keys, one choice. Every key springs back up; the chosen one keeps its pip lit.
   frame: each key is a frame key, as Key's frame prop. span covers the whole row and each key takes an equal share.
   Built on Radix ToggleGroup (single): arrow keys move between keys, Space/Enter choose. The everyday twin of Selector. */
import * as React from "react"
import { ToggleGroup } from "radix-ui"
import { cn, usePart, usePress, useSpringVar, useControlled, type PartProps, type Tone, DEFAULT_SPANS, type Span, warnPlain } from "@/lib/synthkit"
import { KeyFace, isWord } from "@/components/synthkit/key"

export type SegmentedOption = string | { value: string; label?: React.ReactNode; tone?: Tone; disabled?: boolean; "aria-label"?: string }

export type SegmentedProps = PartProps & {
  /** Lists the options, one key each. Their legends share one size: large when each label has one or two
   *  characters, otherwise the word size. */
  options: SegmentedOption[]
  /** Sets the chosen option, when you control it. */
  value?: string
  /** Sets the option it starts on, when it controls itself. Default: the first. */
  defaultValue?: string
  /** Runs when the choice changes, with the new option. */
  onValueChange?: (v: string) => void
  /** Sets the colour the keys light in. An option's own tone overrides it. Default: active. */
  tone?: Tone
  /** Gives the keys low rectangular caps in a black frame, as on a Key. Default: false. */
  frame?: boolean
  /** Locks every key. To lock one, set disabled on its option. Default: false. */
  disabled?: boolean
  className?: string
  style?: React.CSSProperties
  /** Names the group for screen readers. */
  "aria-label"?: string
}

function SegKey({ value, label, tone, on, surface, silent, frame, cols, rows, ariaLabel, disabled, word }: { word: boolean; disabled?: boolean; value: string; label: React.ReactNode; tone: Tone; on: boolean; surface: Record<string, string>; silent: boolean; frame?: boolean; cols: number; rows: number; ariaLabel?: string }) {
  const ref = React.useRef<HTMLButtonElement>(null)
  const { down, handlers } = usePress({ silent, disabled, trigger: "down" })
  useSpringVar(ref, "--_p", down ? 1 : 0, { min: -0.08, max: 1 })
  return (
    <div className="sk sk-key" {...surface} data-frame={frame ? "" : undefined} data-wide={cols > rows ? "" : undefined} data-tall={rows > cols ? "" : undefined} style={{ "--_kc": cols, "--_kr": rows } as React.CSSProperties}>
      <div className="sk-well">
        <ToggleGroup.Item ref={ref} value={value} disabled={disabled} className="sk-body" aria-label={ariaLabel ?? (typeof label === "string" ? label : value)} {...handlers}>
          <KeyFace legend={label} tone={tone} lit={on} word={word} />
        </ToggleGroup.Item>
      </div>
    </div>
  )
}

export function Segmented({ options, value, defaultValue, onValueChange, tone = "active", frame, disabled, material, finish, color, span, at, silent, className, style, ...props }: SegmentedProps) {
  const opts = options.map((o) => (typeof o === "string" ? { value: o, label: o } : { label: o.value, ...o }))
  const part = usePart({ material, finish, color, span, at, silent }, `${opts.length}x1`, false, false, { name: "Segmented", min: `${opts.length}x1` })
  warnPlain(tone, part.color, "Segmented")
  const [v, setV] = useControlled(value, defaultValue ?? opts[0]?.value, onValueChange)
  /* the row's legends share one size: the word size if any option is a word, so "Off" and "On" match */
  const word = opts.some((o) => isWord(o.label))
  return (
    <ToggleGroup.Root
      type="single"
      className={cn("sk-seg", className)}
      value={v}
      onValueChange={(n) => n && setV(n)}
      aria-label={props["aria-label"]}
      style={{ gridColumn: part.style.gridColumn, gridRow: part.style.gridRow, ...style }}
    >
      {opts.map((o) => (
        <SegKey key={o.value} value={o.value} label={o.label} tone={o.tone ?? tone} on={v === o.value}
          surface={part.attrs} silent={part.silent} frame={frame} cols={part.cols / opts.length} rows={part.rows} ariaLabel={o["aria-label"]} disabled={disabled || o.disabled} word={word} />
      ))}
    </ToggleGroup.Root>
  )
}
DEFAULT_SPANS.set(Segmented, (p) => `${(p.options as unknown[] | undefined)?.length ?? 1}x1` as Span)
