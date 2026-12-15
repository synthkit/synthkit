"use client"
/* RecordPlayer: a turntable seen from straight above. A plinth in the part's material carries a platter, a record
   with a coloured label, and a curved tonearm on a pivot at the top right, with a rest to park on. The platter's rim is
   knurled, like the system's knobs, and turns as the record plays. The record turns while `playing`, at a real
   33⅓ or 45 turns a minute, and the arm tracks from the edge of the record to its label as `progress` runs from 0
   to 1. With no progress the arm rests on the first groove while playing and parks on its rest when stopped. The
   record is a button: press it to start or stop. What shows it turning is what shows on a real one. No record is quite flat or
   quite centred, so once every turn the light on the vinyl rocks a little. The print on the label smears into a ring. The fine
   teeth on the platter's rim are drawn turning more slowly than the record, so they can be followed. With `flush` there is no plinth: the same deck sits straight on the case.
   With `cover` a fixed clear lid sits over it all.
   It plays no music: its only sound is the click as it starts and stops. */
import * as React from "react"
import { caps, cn, usePart, useControlled, useSpin, sound, CoverGlass, type PartProps, type Color, type Cover, DEFAULT_SPANS } from "@/lib/synthkit"

export type RecordPlayerProps = PartProps & {
  /** Sets whether the record turns, when you control it. */
  playing?: boolean
  /** Sets whether it starts turning, when it controls itself. Default: false. */
  defaultPlaying?: boolean
  /** Runs when the record is pressed, with whether it should now play. */
  onPlayingChange?: (playing: boolean) => void
  /** Sets the speed, in turns a minute: 33 (which plays at a real 33⅓) or 45. Default: 33. */
  speed?: 33 | 45
  /** Sets how far through the side the arm is, from 0 at the record's edge to 1 at its label. Default: the first
   *  groove while playing, and parked on its rest when stopped. */
  progress?: number
  /** Colours the record's label, in any palette colour. Default: "brick". */
  record?: Color
  /** Leaves the record off, so the bare platter shows with its mat. Pressing still starts and stops it, and the
   *  platter turns. Default: false. */
  bare?: boolean
  /** Colours the platter's mat, in any palette colour. It shows when the record is off (bare). Default: carbon. */
  mat?: Color
  /** Colours the tonearm's tube, in any palette colour. Default: steel. */
  arm?: Color
  /** Drops the plinth. The platter, arm and rest sit straight on the surface under them, and the label takes that
   *  surface's ink. Default: false. */
  flush?: boolean
  /** Makes the record wider than its plinth, so its edge hangs a little over the top, bottom and left. The arm
   *  reaches further to follow it. Default: false. */
  overhang?: boolean
  /** Adds a fixed cover over the deck, clear or smoke (grey acrylic). It shows as its edge, two hinges and a band of
   *  reflected light. It never opens, and you press the record through it. It can't be used with overhang. Default:
   *  none. */
  cover?: Cover
  /** Prints a label in the corner of the plinth, which is also its name for screen readers. */
  label?: string
  /** Locks it. Pressing does nothing, and it keeps turning or stays stopped as it was. Default: false. */
  disabled?: boolean
  className?: string
  style?: React.CSSProperties
  /** Names it for screen readers, when it has no label. */
  "aria-label"?: string
} & ({ cover?: undefined } | { overhang?: false })

/** The arm's turn in degrees from pointing straight down: parked, on the first groove, and on the last. A record
    that overhangs is 1.4 times as wide, so the arm parks further out and swings through a wider arc. */
const ARM = { fit: { parked: 17, first: 34.6, last: 53.5 }, overhang: { parked: 6, first: 22.1, last: 48.8 } }

export function RecordPlayer({ playing, defaultPlaying = false, onPlayingChange, speed = 33, progress, record = "brick", bare = false, mat = "carbon", arm: armColor, flush, overhang, cover, label, disabled, material, finish, color, span, at, silent, className, style, ...props }: RecordPlayerProps) {
  const part = usePart({ material, finish, color, span, at, silent }, "4x3", false, flush, { name: "RecordPlayer", min: "4x3" })
  const [on, setOn] = useControlled(playing, defaultPlaying, onPlayingChange)
  const p = progress == null ? null : Math.min(1, Math.max(0, progress))
  const a = overhang ? ARM.overhang : ARM.fit
  const arm = p == null ? (on ? a.first : a.parked) : a.first + (a.last - a.first) * p
  const name = props["aria-label"] ?? label ?? "Record player"
  /* it turns at its real speed, 200 or 270 degrees a second; the shared spin sets --_v, --_rot and --_wob */
  const root = React.useRef<HTMLDivElement>(null)
  useSpin(root, on, speed === 33 ? 200 : 270, { up: 0.6, down: 1.2 })
  return (
    <div ref={root} className={cn("sk sk-rp", className)} {...part.attrs} data-playing={on ? "" : undefined} data-flush={flush ? "" : undefined} data-overhang={overhang ? "" : undefined} data-bare={bare ? "" : undefined} role="group"
      aria-label={`${name}${bare ? ", no record" : ""}: ${on ? `playing at ${speed === 33 ? "33⅓" : "45"}` : "stopped"}${p == null ? "" : `, ${Math.round(p * 100)}% through the side`}`}
      style={{ ...part.style, "--_rl": `var(--sk-${record})`, "--_mat": `var(--sk-${mat})`, ...(armColor ? { "--_armc": `var(--sk-${armColor})` } : {}), "--_arm": arm, ...style } as React.CSSProperties}>
      <div className="sk-panel">
        <div className="sk-rp-deck">
          <span className="sk-rp-platter" />
          <button type="button" className="sk-rp-record" disabled={disabled} aria-pressed={on} aria-label="Play"
            onClick={() => { if (!part.silent) sound("clunk"); setOn(!on) }}>
            {/* the label turns with the record; at speed its print smears into a ring */}
            <span className="sk-rp-turn"><span className="sk-rp-label"><i /><b /></span></span>
            <span className="sk-rp-sheen" />
            <span className="sk-rp-spindle" />
          </button>
          <span className="sk-rp-rest" />
          <span className="sk-rp-base" />
          {/* The arm, drawn pointing straight down from its pivot at 0,0, in hundredths of the deck's height. The tube
              bows out and hooks back, and the headshell cants in toward the record, so the stylus under its far end
              sits 70 below the pivot. */}
          <span className="sk-rp-arm"><span className="sk-rp-arm-turn">
            <svg viewBox="-20 -26 40 104" aria-hidden="true">
              <rect className="sk-rp-weight" x="-6" y="-23" width="12" height="14" rx="2.5" />
              <path className="sk-rp-tube" d="M0 -10 L0 8 C0 26 6 38 6 48 C6 55 4 58 2.5 60.5" />
              <path className="sk-rp-shine" d="M0 -10 L0 8 C0 26 6 38 6 48 C6 55 4 58 2.5 60.5" />
              <g transform="translate(1.2 65) rotate(18)">
                <rect className="sk-rp-head" x="-3.6" y="-6.5" width="7.2" height="13" rx="1.4" />
                <rect className="sk-rp-lift" x="3.6" y="-4" width="4.6" height="1.6" rx=".8" />
              </g>
            </svg>
          </span></span>
          <span className="sk-rp-cap" />
        </div>
        {label && <span className="sk-lab">{caps(label)}</span>}
        {cover && !overhang && <CoverGlass tint={cover} />}
      </div>
    </div>
  )
}
DEFAULT_SPANS.set(RecordPlayer, "4x3")
