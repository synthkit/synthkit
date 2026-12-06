"use client"
/* DiscPlayer: a top-loading disc player seen from straight above. A plinth in the part's material has a round tray
   cut into it, dark like the bed, and a shallow scoop dished into the plinth at each side to lift the disc out. The disc is bare by default: a
   mirror that splits the light into colour where the sun falls, with a knurled clamp over the hub. Give it `disc`
   to print it in a palette colour, leaving a mirror band at its rim and round its centre.
   The disc is a button: press it to start or stop. It spins up to a real 360 turns a minute and runs down again
   when stopped. At speed its marks smear into rings, as they would to the eye; the light on the disc stays where
   the sun puts it. With `flush` there is no plinth: the tray is cut straight into the case.
   With `cover` it is enclosed: the plinth becomes a frame round a window, with a solid strip from the hub to the
   frame and an indicator at the centre.
   It plays no music: its only sound is the click as it starts and stops. */
import * as React from "react"
import { caps, cn, usePart, useControlled, useSpin, sound, CoverGlass, Pip, COLORS, LIGHT_FROM, type PartProps, type Color, type Cover, DEFAULT_SPANS } from "@/lib/synthkit"

export type DiscPlayerProps = PartProps & {
  /** Sets whether the disc turns, when you control it. */
  playing?: boolean
  /** Sets whether it starts turning, when it controls itself. Default: false. */
  defaultPlaying?: boolean
  /** Runs when the disc is pressed, with whether it should now play. */
  onPlayingChange?: (playing: boolean) => void
  /** Prints the disc in any palette colour. Its marks print dark on a light colour and light on a dark one. Default:
   *  none, a bare mirror disc. */
  disc?: Color
  /** Drops the plinth. The tray is cut straight into the surface under it, and the label takes that surface's ink.
   *  Default: false. */
  flush?: boolean
  /** Makes the disc wider than its plinth, so its edge hangs a little over the sides. Default: false. */
  overhang?: boolean
  /** Encloses the disc, so the plinth becomes a frame round a clear or smoke (grey acrylic) window. A strip runs
   *  from the hub to the frame and carries the label. A light at the centre of the disc shows while it plays. The
   *  cover never opens, and you press the disc through it. It can't be used with overhang. Default: none. */
  cover?: Cover
  /** Prints a label in the corner of the plinth, or along the strip when covered. It is also its name for screen
   *  readers. */
  label?: string
  /** Locks it. Pressing does nothing, and it keeps turning or stays stopped as it was. Default: false. */
  disabled?: boolean
  className?: string
  style?: React.CSSProperties
  /** Names it for screen readers, when it has no label. */
  "aria-label"?: string
} & ({ cover?: undefined } | { overhang?: false })

/** Top speed, in degrees a second: 360 turns a minute, six a second. */
const TOP = 2160

export function DiscPlayer({ playing, defaultPlaying = false, onPlayingChange, disc, flush, overhang, cover, label, disabled, material, finish, color, span, at, silent, className, style, ...props }: DiscPlayerProps) {
  const part = usePart({ material, finish, color, span, at, silent }, "3x3", false, flush, { name: "DiscPlayer", min: "2x2" })
  const [on, setOn] = useControlled(playing, defaultPlaying, onPlayingChange)
  const name = props["aria-label"] ?? label ?? "Disc player"
  const covered = cover && !overhang

  /* it spins up to a real disc's speed; the shared spin sets --_v, --_rot and --_drift on the root */
  const root = React.useRef<HTMLDivElement>(null)
  useSpin(root, on, TOP)

  return (
    <div ref={root} className={cn("sk sk-dp", className)} {...part.attrs} data-playing={on ? "" : undefined} data-flush={flush ? "" : undefined} data-raw={disc ? undefined : ""} data-overhang={overhang ? "" : undefined} data-cover={covered ? "" : undefined} role="group"
      aria-label={`${name}: ${on ? "playing" : "stopped"}`}
      style={{ ...part.style, ...(disc ? { "--_dc": `var(--sk-${disc})`, "--_di": COLORS[disc].l >= LIGHT_FROM ? "rgba(0,0,0,.78)" : "rgba(255,255,255,.86)" } : {}), ...style } as React.CSSProperties}>
      <div className="sk-panel">
        <div className="sk-dp-deck">
          {/* a scoop each side of the tray, dished into the plinth, to get a finger under the disc */}
          <span className="sk-dp-scoop" /><span className="sk-dp-scoop" />
          <span className="sk-dp-tray" />
          <button type="button" className="sk-dp-disc" disabled={disabled} aria-pressed={on} aria-label="Play"
            onClick={() => { if (!part.silent) sound("clunk"); setOn(!on) }}>
            {/* at speed, the marks smear into rings */}
            <span className="sk-dp-smear" />
            {/* what turns: the marks on the disc and the clamp over its hub */}
            <span className="sk-dp-turn"><span className="sk-dp-print">{disc ? <><i /><b /></> : <u />}</span><span className="sk-dp-clamp" /></span>
            <span className="sk-dp-sheen" />
            <span className="sk-dp-cap" />
          </button>
        </div>
        {label && <span className="sk-lab">{caps(label)}</span>}
        {/* covered: the plinth becomes a frame round a window; a solid strip crosses the window from the hub to the
            frame, with a round boss over the hub and the label printed along it; and an indicator at the centre of
            the disc is lit while it plays */}
        {covered && <><CoverGlass tint={cover} /><span className="sk-dp-bar" aria-hidden="true">{label && <b>{label}</b>}</span><Pip className="sk-dp-dot" on={on} aria-hidden="true" /></>}
      </div>
    </div>
  )
}
DEFAULT_SPANS.set(DiscPlayer, "3x3")
