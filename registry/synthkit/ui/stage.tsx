"use client"
/* Stage: the surface an instrument sits on, like a desk or a mat. It fills the width of its container and holds one or
   more Cases side by side, centred on each other, each with its own grid. The stage sits outside the grid: its texture is set in pixels, so it is the same desk at
   every density. Each case casts its shadow onto it from the sunlight (--sk-sun). Seen from straight above: no
   perspective, horizon or vignette. */
import * as React from "react"
import { cn, COLORS, LIGHT_FROM, type Color, sunAngle, type Sun } from "@/lib/synthkit"

/** A named scene: a texture in a colour (`--sk-<scene>`). Listed light to dark; l is the colour's OKLab lightness. */
export type Scene = "paper" | "concrete" | "walnut" | "felt"
export const SCENES: Record<Scene, { name: string; l: number }> = {
  paper: { name: "Paper", l: 0.929 },
  concrete: { name: "Concrete", l: 0.729 },
  walnut: { name: "Walnut", l: 0.357 },
  felt: { name: "Felt", l: 0.349 },
}

export type StageProps = Omit<React.ComponentProps<"div">, "color"> & {
  /** Sets the surface under the cases, as paper, concrete, walnut or felt. A palette colour gives a plain matte
   *  surface. Default: paper. */
  scene?: Scene | Color
  /** Sets where the sun is for everything on the stage, as a direction such as "top-right" or in degrees. 0 is the
   *  top and 90 the right. Default: top-left. */
  sun?: Sun
  /** Holds one or more cases. */
  children?: React.ReactNode
}

export function Stage({ scene = "paper", sun, className, style, children, ...props }: StageProps) {
  const named = scene in SCENES
  return (
    <div
      className={cn("sk sk-stage", className)}
      data-scene={named ? scene : "plain"}
      data-color={named ? undefined : scene}
      data-shade={(named ? SCENES[scene as Scene].l : COLORS[scene as Color].l) < LIGHT_FROM ? "dark" : "light"}
      style={{ ...(sun != null ? ({ "--sk-sun": `${sunAngle(sun)}deg` } as React.CSSProperties) : {}), ...style }}
      {...props}
    >
      {children}
    </div>
  )
}
