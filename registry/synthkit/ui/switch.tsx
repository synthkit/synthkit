"use client"
/* Switch: on/off as a round knob sliding in a recessed pill-shaped channel. Off, the channel is dark; on, the knob
   sits at the right and the channel shows its colour. Fits one cell. Built on Radix Switch: role="switch". */
import * as React from "react"
import { Switch as SwitchPrimitive } from "radix-ui"
import { caps, cn, usePart, useSpringVar, useControlled, sound, type PartProps, type Color, capAttrs } from "@/lib/synthkit"

export type SwitchProps = PartProps &
  Omit<React.ComponentProps<typeof SwitchPrimitive.Root>, "children"> & {
    /** Prints a label over or under the switch, which is also its name for screen readers. Pressing the label, or
     *  anywhere on the tile, flips the switch. */
    label?: string
    /** Sets where the label prints: top (over the channel) or bottom (under it). Each is on the same line as a Dial's
     *  label printed there. There is no corner, because the channel is centred under its name. Default: top. */
    labelAt?: "top" | "bottom"
    /** Colours the round cap, in any palette colour. When on, the channel takes a dark shade of it. Default: the
     *  active colour. */
    cap?: Color
    /** Drops the body, so the channel is cut straight into the case and the switch takes the case's surface.
     *  Default: false. */
    flush?: boolean
    /** Sets whether it is on, when you control it. */
    checked?: boolean
    /** Sets whether it starts on, when it controls itself. */
    defaultChecked?: boolean
    /** Runs each time it changes, with whether it is now on. */
    onCheckedChange?: (checked: boolean) => void
  }

export function Switch({ label, labelAt = "top", cap, flush, checked, defaultChecked = false, onCheckedChange, material, finish, color, span, at, silent, disabled, className, style, ...props }: SwitchProps) {
  const part = usePart({ material, finish, color, span, at, silent }, "1x1", false, !!flush, { name: "Switch", min: "1x1", max: "1x1", tile: true })
  const [on, setOn] = useControlled<boolean>(checked, defaultChecked, onCheckedChange)
  const root = React.useRef<HTMLDivElement>(null)
  const pill = React.useRef<HTMLButtonElement>(null)
  useSpringVar(root, "--_f", on ? 1 : 0)
  return (
    <div ref={root} className={cn("sk sk-switch", className)} {...part.attrs} data-cap={capAttrs(cap, "signal")["data-cap"]} data-on={on ? "" : undefined} data-label-at={labelAt} data-flush={flush ? "" : undefined} data-disabled={disabled ? "" : undefined} style={{ ...part.style, ...capAttrs(cap, "signal").style, ...style }}>
      <div className="sk-well">
        {/* the whole tile, its printed name included, flips the switch, as a label does; the channel stays the one control */}
        <div className="sk-body" onClick={(e) => { if (!disabled && !pill.current?.contains(e.target as Node)) pill.current?.click() }}>
          {label && <span className="sk-lab">{caps(label)}</span>}
          <SwitchPrimitive.Root ref={pill} className="sk-pill" checked={on} disabled={disabled} aria-label={props["aria-label"] ?? label}
            onCheckedChange={(v) => { setOn(v); if (!part.silent) sound(v ? "keyDown" : "keyUp") }} {...props}>
            <SwitchPrimitive.Thumb className="sk-pknob" />
          </SwitchPrimitive.Root>
        </div>
      </div>
    </div>
  )
}
