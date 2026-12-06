"use client"
/* Jack: a fixture. A socket for a cable, seen from straight above: a nut in its own material round a dark hole, with
   its name printed beside it on the surface. It takes no cable and does nothing when pressed: it is there so a panel
   shows its inputs and outputs. */
import * as React from "react"
import { caps, cn, usePart, warnOnce, DEFAULT_SPANS, type PartProps, type Material } from "@/lib/synthkit"

export type JackProps = Omit<PartProps, "silent"> & {
  /** Sets the socket, as mini (a 3.5 mm jack) or large (a 6.35 mm, quarter-inch jack). Default: mini. */
  size?: "mini" | "large"
  /** Sets the nut round the hole, as hex or round (a plain ring). Default: hex. */
  nut?: "hex" | "round"
  /** Sets the nut's material. A <SynthKit> or Case around the jack doesn't change it. Default: lathe. */
  material?: Material
  /** Prints the jack's name, such as "Out" or "MIDI", in the ink of the surface. It prints in the jack's cells, so a
   *  large jack with a label needs 1x1. A mini jack's label fits in 0.5x0.5. At a cell's height or more the name
   *  sits on a Dial's label line and the nut centres in the space left; under that, nut and name stack centred. */
  label?: string
  /** Sets where the name prints, under the nut or over it. Default: bottom. */
  labelAt?: "bottom" | "top"
  className?: string
  style?: React.CSSProperties
}

export function Jack({ size = "mini", nut = "hex", material = "lathe", label, labelAt = "bottom", finish, color, span, at, className, style }: JackProps) {
  /* the part sits on the surface, so its name takes the surface's ink; the nut is in its own material */
  const part = usePart({ span, at }, "0.5x0.5", false, true, { name: "Jack", min: "0.5x0.5" })
  const metal = usePart({ material, finish, color }, "0.5x0.5")
  /* a large nut fills a half-cell jack, leaving its label no room */
  if (size === "large" && label && part.rows < 1) warnOnce(`a large Jack with a label needs a cell's height, such as span="1x1"; at ${part.cols}x${part.rows} its label "${label}" has no room.`)
  return (
    <div className={cn("sk sk-fixture sk-jack", className)} {...part.attrs} data-size={size} data-label-at={labelAt} data-lined={label && part.rows >= 1 ? "" : undefined} aria-hidden="true" style={{ ...part.style, ...style }}>
      <span className={cn("sk sk-jack-nut")} {...metal.attrs} data-nut={nut}><i /></span>
      {label && <span className="sk-lab">{caps(label)}</span>}
    </div>
  )
}
DEFAULT_SPANS.set(Jack, "0.5x0.5")
