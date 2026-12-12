"use client"
/* Keybed: a run of musical keys in their own dark bed, played by pointer, keyboard focus or letter shortcuts.
   profile piano (default): long natural keys with short, narrow sharps over their top half. profile round: uniform
   round keys, the naturals along the bottom row and the sharps a half cell over in the top row. profile pill: the
   sharps as dark caps on light tiles, a half cell over in the top row, and tall pill-capped naturals two cells deep
   below, in a bed cut to fit them like Case pockets. profile rubber: silicone keys with round ends, as a rubber Key
   drawn as a pill, the sharps and naturals the same size, each half the keybed tall, in one plate round both rows. Every profile's keys sit in the bed, press with the one shared
   travel and spring, and report each note as it goes down and comes up. The keybed is one tab stop: the arrow keys,
   Home and End move between its keys. Dragging across it plays each key in turn. */
import * as React from "react"
import { cn, TRACKS, DEFAULT_SPANS, usePart, SurfaceProvider, useSurfaceUnder, BED_SURFACE, usePress, useShortcut, useSpringVar, Pip, type PartProps, type At, type Material, type Reach, type Color, type Tone, warnPlain } from "@/lib/synthkit"
import { Key, KeybedBar } from "@/components/synthkit/key"
import { Pockets, track } from "@/components/synthkit/case"
import { Blank } from "@/components/synthkit/blank"

const NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"]
const NATURAL = [0, 2, 4, 5, 7, 9, 11]
/* the letter keys, by semitones above the lowest C, in the usual computer-keyboard layout */
const LETTERS = ["A", "W", "S", "E", "D", "F", "T", "G", "Y", "H", "U", "J", "K", "O", "L", "P", ";"]

/** "C3" → 48. Accepts a natural note name with an octave. */
function midiOf(note: string) {
  const m = /^([A-G])(-?\d)$/.exec(note.trim())
  if (!m) throw new Error(`Keybed: from must be a natural note with an octave, such as "C3". Got "${note}".`)
  return 12 * (Number(m[2]) + 1) + NATURAL["CDEFGAB".indexOf(m[1])]
}
/** "C3", "F#4", "F♯4", "Bb2" or a MIDI number → MIDI number. */
function midiOfAny(note: string | number) {
  if (typeof note === "number") return note
  const m = /^([A-G])([#♯b♭]?)(-?\d)$/.exec(note.trim())
  if (!m) return NaN
  return 12 * (Number(m[3]) + 1) + NATURAL["CDEFGAB".indexOf(m[1])] + (m[2] === "#" || m[2] === "♯" ? 1 : m[2] ? -1 : 0)
}
const warned = new Set<string>()
const warnOnce = (key: string, msg: string) => { if (!warned.has(key)) { warned.add(key); console.warn(`SynthKit: ${msg}`) } }
/** The fewest cells tall each profile can be: a piano key needs one; round and pill need a row for the sharps. */
const MIN_ROWS = { piano: 1, round: 2, pill: 3, rubber: 3 } as const
const MAX_ROWS = 6
/** How many cells tall each profile is when rows isn't given: rubber's keys, sharps and naturals alike, are 1½ cells. */
const DEFAULT_ROWS = { piano: 2, round: 2, pill: 3, rubber: 3 } as const
/** The step rows go in: quarter cells, or halves on rubber, whose two rows of keys each take half. */
const ROW_STEP = (profile: keyof typeof DEFAULT_ROWS) => (profile === "rubber" ? 2 : 4)
/** The rows a keybed is drawn at: on its step, within its profile's range. */
const rowsOf = (profile: keyof typeof DEFAULT_ROWS, rows?: number) => {
  const n = ROW_STEP(profile), asked = Math.round((rows ?? DEFAULT_ROWS[profile]) * n) / n
  return { asked, tall: Math.min(MAX_ROWS, Math.max(MIN_ROWS[profile], asked)) }
}
const WIDTHS = [1, 0.75, 0.5]
export const noteName = (midi: number) => `${NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`

export type KeybedProps = Omit<PartProps, "span" | "material"> & {
  /** Colours its bed, as a dark tone of any palette colour, as on Case. In a Case given a bedColor, it takes the
   *  Case's. Default: carbon, or the Case's bedColor. */
  bedColor?: Color
  /** Sets its bed as a rubber mat edged with a seam, in place of a recess, as on Case: for a plate round the keys,
   *  raised or level. In a Case given mat, it takes the Case's. Default: false. */
  mat?: boolean
  /** Sets the naturals' material. A piano keybed keeps its own, so a dark instrument keeps light keys. Round, pill
   *  and rubber keys are keycaps and take the instrument's material, like other keys. Default: studio on piano; on
   *  round, pill and rubber, the instrument's. */
  material?: Material
  /** Sets the shape of the keys. piano has long naturals and short sharps, and round has uniform round keys in two
   *  rows. pill has sharps as dark caps on light tiles, over tall pill-capped naturals. rubber has silicone keys with
   *  round ends, sharps and naturals the same size, all one colour, in one plate with a groove round each key. Rubber keys go down half as far as
   *  the others and land with a soft knock. */
  profile?: "round" | "piano" | "pill" | "rubber"
  /** Sets the lowest key, as a natural note with its octave, such as "C3". */
  from?: string
  /** Sets how many naturals it has. Each is width cells wide. */
  keys?: number
  /** Sets how many cells tall it is, up to 6, in quarter cells, such as 3.5. piano needs at least 1, round 2, and pill
   *  and rubber 3. On rubber the sharps and naturals each take half, so its rows go in halves, keeping each row of keys
   *  on quarters. A value off its step is drawn at the nearest step, and one out of range is clamped; both warn.
   *  Default: 2; 3 for pill and rubber. */
  rows?: number
  /** Sets each natural's width, as 1, 0.75 or 0.5 cells, to match a real keyboard's pitch. The keybed is keys ×
   *  width cells wide. Pill and rubber keys are always 1 wide, and any other width on them warns. Default: 1. */
  width?: 1 | 0.75 | 0.5
  /** Prints each C's name, such as C3 or C4, on its key. Default: true. */
  octaves?: boolean
  /** Puts a legend on any key, by note name ("C4", "F♯4" or "F#4") or MIDI number. Use it for numbers on the sharps
   *  or icons on the naturals. A legend replaces the octave print on its key. Default: none. */
  legends?: Record<string | number, React.ReactNode>
  /** Extends a key's body into the space beside it, by note name or MIDI number. For example, { "D#4": { right: 0.5
   *  } }. The key's cap stays over its note. Round, pill and rubber keybeds only. Default: none. */
  reach?: Record<string | number, Reach>
  /** Puts a blank tile in each empty sharp position, between E and F and between B and C. The sharps then run
   *  unbroken. Pill only. Default: false. */
  blanks?: boolean
  /** Runs as a key goes down or up, with the note's name ("F♯4"), true or false, and its MIDI number. C4 is middle
   *  C, MIDI 60. */
  onNoteChange?: (note: string, pressed: boolean, midi: number) => void
  /** Lights notes held elsewhere, by name ("C3", "F♯4") or MIDI number. The keys still spring back. Default: none. */
  held?: (string | number)[]
  /** Sets the indicator's form. pip is a small light on each held key. bar is a light pipe set in every key:
   *  centred, or over a legend at the key's foot; an unlit socket when off, and lit in its tone while the key is down
   *  or held. bar is drawn on rubber keybeds; on the others it shows as the pip. Default: pip. */
  indicator?: "pip" | "bar"
  /** Sets the colour the keys light in, as on Key: pick it for what the light means, such as plain for a white light
   *  that only shows a key is down. Pick one that stands apart from the keys' colour: active hardly shows on Signal. Default: active. */
  tone?: Tone
  /** Lets the computer keyboard play it, on the keys from A to ; starting at the first C. */
  shortcuts?: boolean
  /** Locks every key. Default: false. */
  disabled?: boolean
  /** Names it for screen readers. Default: Keyboard. */
  "aria-label"?: string
  className?: string
  style?: React.CSSProperties
}

type Note = { midi: number; sharp: boolean; x: number; letter?: string }

/** Every note from `from` across `keys` naturals, each with its x in cells: naturals on whole cells, sharps on the
    boundary between their neighbours. */
function layout(from: string, keys: number, shortcuts: boolean): Note[] {
  const lo = midiOf(from)
  const c = lo - (lo % 12) + (lo % 12 ? 12 : 0) // the first C at or above the lowest key
  const out: Note[] = []
  let n = 0
  for (let midi = lo; n < keys; midi++) {
    const sharp = !NATURAL.includes(midi % 12)
    if (!sharp) n++
    out.push({ midi, sharp, x: sharp ? n : n - 1, letter: shortcuts && midi >= c ? LETTERS[midi - c] : undefined })
  }
  return out.filter((k) => !(k.sharp && k.x >= keys))
}


type Roving = { tabIndex: number; onFocus: () => void; "data-midi": number }

/** One key of the piano profile: a flat-topped key seen from straight above. */
function PianoKey({ note, edge, legend, onNoteChange, lit, tone, roving, silent, disabled, finish }: { note: Note; edge?: "start" | "end"; legend?: React.ReactNode; onNoteChange?: KeybedProps["onNoteChange"]; lit: boolean; tone: Tone; roving: Roving; silent: boolean; disabled?: boolean; finish: string }) {
  const ref = React.useRef<HTMLButtonElement>(null)
  const { down, press, release, handlers } = usePress({ silent, disabled, trigger: "down" })
  useShortcut(note.letter, ref, press, release)
  useSpringVar(ref, "--_p", down ? 1 : 0, { min: -0.08, max: 1 })
  const cb = React.useRef(onNoteChange); cb.current = onNoteChange
  const was = React.useRef(false)
  React.useEffect(() => { if (down !== was.current) { was.current = down; cb.current?.(noteName(note.midi), down, note.midi) } }, [down, note.midi])
  const name = noteName(note.midi)
  return (
    <button ref={ref} type="button" aria-label={name} aria-keyshortcuts={note.letter} disabled={disabled} {...roving} {...handlers}
      className={cn("sk-pk", note.sharp && "sk sk-pk-sharp")} data-edge={edge} data-color={note.sharp ? "carbon" : undefined} data-shade={note.sharp ? "dark" : undefined} data-finish={note.sharp ? finish : undefined}
      style={{ "--_x": note.x } as React.CSSProperties}>
      {lit && <Pip on tone={tone} aria-hidden />}
      {(note.letter || legend != null) && (
        <span className="sk-pk-print" aria-hidden>
          {legend != null && <span className="sk-pk-legend">{legend}</span>}
          {note.letter && <span className="sk-pk-sc">{note.letter}</span>}
        </span>
      )}
    </button>
  )
}

export function Keybed({ profile = "piano", from = "C3", keys = 8, rows, width: wAsk = 1, octaves = true, legends, reach, blanks = false, indicator = "pip", tone = "active", onNoteChange, held, shortcuts = false, disabled, material: own, finish, color, bedColor, mat, at, silent, className, style, ...props }: KeybedProps) {
  /* piano keeps light naturals on any instrument; round and pill keys are keycaps, so they take the instrument's material */
  const material = own ?? (profile === "piano" ? "studio" : undefined)
  const least = MIN_ROWS[profile]
  const tiled = profile === "pill" || profile === "rubber"
  const { asked, tall } = rowsOf(profile, rows)
  if (rows != null && asked !== rows) warnOnce(`rows-step-${profile}-${rows}`, `a ${profile} Keybed's rows go in ${profile === "rubber" ? "halves" : "quarters"}; rows={${rows}} is drawn as ${asked}.`)
  if (tall !== asked) warnOnce(`rows-${profile}-${asked}`, `a ${profile} Keybed is ${least} to ${MAX_ROWS} cells tall; rows={${rows}} is drawn as ${tall}.`)
  let w: number = WIDTHS.includes(wAsk) ? wAsk : 1
  if (w !== wAsk) warnOnce(`width-${wAsk}`, `a Keybed's width is 1, 0.75 or 0.5; width={${wAsk}} is drawn as 1.`)
  if (tiled && w !== 1) { warnOnce(`width-${profile}-${w}`, `a ${profile} Keybed's keys are always 1 wide; width={${w}} is drawn as 1.`); w = 1 }
  const bar = indicator === "bar" && profile === "rubber"
  if (indicator === "bar" && !bar) warnOnce(`bar-${profile}`, `indicator="bar" is drawn on a rubber Keybed; a ${profile} Keybed shows the pip.`)
  if (blanks && profile !== "pill") warnOnce(`blanks-${profile}`, `blanks is for a pill Keybed; a ${profile} Keybed has no tiles to fill.`)
  const part = usePart({ material, finish, color, span: `${keys * w}x${tall}`, at, silent })
  warnPlain(tone, part.color, "Keybed")
  /* each key's reach, by MIDI number */
  const reachOf = React.useMemo(() => {
    const m = new Map<number, Reach>()
    for (const [k, v] of Object.entries(reach ?? {})) { const midi = /^-?\d+$/.test(k) ? Number(k) : midiOfAny(k); if (!Number.isNaN(midi)) m.set(midi, v) }
    if (m.size && profile === "piano") warnOnce("reach-piano", "reach is for round and pill Keybeds; a piano key's shape is fixed.")
    return m
  }, [reach, profile])
  /* what each key prints: its legend if it has one, else its name on a C while octaves are on */
  const legendOf = React.useMemo(() => {
    const m = new Map<number, React.ReactNode>()
    for (const [k, v] of Object.entries(legends ?? {})) {
      const midi = /^-?\d+$/.test(k) ? Number(k) : midiOfAny(k)
      if (Number.isNaN(midi)) warnOnce(`legend-${k}`, `a Keybed legend is keyed by a note name such as "C4" or "F#4", or a MIDI number; "${k}" isn't one.`)
      else m.set(midi, v)
    }
    return (n: Note): React.ReactNode => m.has(n.midi) ? m.get(n.midi) : octaves && !n.sharp && n.midi % 12 === 0 ? noteName(n.midi) : undefined
  }, [legends, octaves])
  const notes = React.useMemo(() => layout(from, keys, shortcuts), [from, keys, shortcuts])
  /* the sharps' row: one cell on pill; on rubber half the keybed, so sharps and naturals are the same size */
  const sharpRows = profile === "rubber" ? tall / 2 : 1
  /* a pill or rubber sharp centred on the seam between its naturals, in the case's 1-based quarter units */
  const sharpAt = (n: Note): At => `${n.x + 0.5},1`
  /* pill with blanks: each boundary between naturals that has no sharp over it (E–F, B–C) */
  const gaps = profile === "pill" && blanks ? Array.from({ length: keys - 1 }, (_, i) => i + 1).filter((x) => !notes.some((n) => n.sharp && n.x === x)) : []
  const lit = React.useMemo(() => new Set((held ?? []).map(midiOfAny)), [held])
  const report = (n: Note) => (p: boolean) => onNoteChange?.(noteName(n.midi), p, n.midi)

  /* one tab stop: the focused key (the first C until one is chosen) takes Tab; the arrows, Home and End move along */
  const [focus, setFocus] = React.useState<number | null>(null)
  const stop = focus != null && notes.some((n) => n.midi === focus) ? focus : (notes.find((n) => n.midi % 12 === 0) ?? notes[0]).midi
  const roving = (n: Note): Roving => ({ tabIndex: n.midi === stop ? 0 : -1, onFocus: () => setFocus(n.midi), "data-midi": n.midi })
  const root = React.useRef<HTMLDivElement>(null)
  const onKeyDown = (e: React.KeyboardEvent) => {
    const i = notes.findIndex((n) => n.midi === stop)
    const to = { ArrowLeft: i - 1, ArrowDown: i - 1, ArrowRight: i + 1, ArrowUp: i + 1, Home: 0, End: notes.length - 1 }[e.key]
    if (to == null) return
    e.preventDefault()
    const n = notes[Math.max(0, Math.min(notes.length - 1, to))]
    setFocus(n.midi)
    root.current?.querySelector<HTMLElement>(`[data-midi="${n.midi}"]`)?.focus()
  }

  /* gliding: while a key is held by the pointer, moving onto another key releases the first and presses the next */
  const onPointerMove = (e: React.PointerEvent) => {
    if (!(e.buttons & 1)) return
    const from = (e.target as HTMLElement).closest<HTMLElement>("[data-midi]")
    const to = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-midi]")
    if (!from || !to || to === from || !root.current?.contains(to) || (to as HTMLButtonElement).disabled) return
    if (from.hasPointerCapture(e.pointerId)) from.releasePointerCapture(e.pointerId)
    to.dispatchEvent(new PointerEvent("pointerdown", { pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary, button: 0, buttons: 1, clientX: e.clientX, clientY: e.clientY, bubbles: true, cancelable: true }))
  }

  /* the keybed is its own bed, so the keys in it count as in a pocket wherever it is written */
  const under = useSurfaceUnder() ?? BED_SURFACE
  return (
    <SurfaceProvider finish={under.finish} color={under.color} on="bed">
    <KeybedBar.Provider value={bar}>
    <div ref={root} role="group" aria-label={props["aria-label"] ?? "Keyboard"} className={cn("sk sk-keybed", className)} {...part.attrs} data-profile={profile} data-bed-color={bedColor} data-mat={mat ? "" : undefined} style={{ ...part.style, "--_kw": w, ...(bedColor ? { "--_bedc": `var(--sk-${bedColor})` } : {}), ...style } as React.CSSProperties}
      onKeyDown={onKeyDown} onPointerMove={onPointerMove}>
      {tiled ? (
        /* a grid like a Case's bed: pill traces its pockets round the keys, rubber has one round them all */
        <div className="sk-bed sk-kb-pockets" style={{ gridTemplateColumns: `repeat(${keys * TRACKS},${track})`, gridTemplateRows: `repeat(${tall * TRACKS},${track})` }}>
          <Pockets cols={keys} rows={tall} pockets={profile === "rubber" ? [["1,1", `${keys}x${tall}`]] : [...notes.filter((n) => n.sharp).map((n) => { const r = reachOf.get(n.midi) ?? {}; return [`${n.x + 0.5 - (r.left ?? 0)},${1 - (r.top ?? 0)}`, `${1 + (r.left ?? 0) + (r.right ?? 0)}x${1 + (r.top ?? 0) + (r.bottom ?? 0)}`] as [string, string] }), ...gaps.map((x) => [`${x + 0.5},1`, "1x1"] as [string, string]), ["1,2", `${keys}x${tall - 1}`]]} />
          {gaps.map((x) => <Blank key={`b${x}`} at={`${x + 0.5},1`} material={material} finish={finish} color={color} />)}
          {notes.map((n) => (
            <Key key={n.midi} profile={profile === "rubber" ? "rubber" : undefined} at={n.sharp ? sharpAt(n) : `${n.x + 1},${1 + sharpRows}`} span={n.sharp ? `1x${sharpRows}` : `1x${tall - sharpRows}`} cap={n.sharp && profile === "pill" ? "carbon" : undefined}
              legend={legendOf(n)} shortcut={n.letter} aria-label={noteName(n.midi)}
              material={material} finish={finish} color={color} silent={part.silent}
              tone={bar || lit.has(n.midi) ? tone : undefined} lit={lit.has(n.midi)} reach={reachOf.get(n.midi)} {...roving(n)} disabled={disabled} onPressedChange={report(n)} />
          ))}
        </div>
      ) : (
      <div className="sk-kb-bed">
        {profile === "piano"
          ? notes.map((n) => <PianoKey key={n.midi} note={n} edge={n.sharp ? undefined : n.x === 0 ? "start" : n.x === keys - 1 ? "end" : undefined} legend={legendOf(n)} onNoteChange={onNoteChange} lit={lit.has(n.midi)} tone={tone} roving={roving(n)} silent={part.silent} disabled={disabled} finish={part.finish} />)
          : notes.map((n) => (
            <span key={n.midi} className="sk-kb-cell" style={{ "--_x": n.sharp ? n.x - 0.5 : n.x, "--_y": n.sharp ? 0 : 1 } as React.CSSProperties}>
              <Key span={n.sharp ? `${w}x1` : `${w}x${tall - 1}`} legend={legendOf(n)} shortcut={n.letter} aria-label={noteName(n.midi)}
                material={material} finish={finish} color={n.sharp ? "carbon" : color} silent={part.silent}
                tone={bar || lit.has(n.midi) ? tone : undefined} lit={lit.has(n.midi)} reach={reachOf.get(n.midi)} {...roving(n)} disabled={disabled} onPressedChange={report(n)} />
            </span>
          ))}
      </div>
      )}
    </div>
    </KeybedBar.Provider>
    </SurfaceProvider>
  )
}
/* the Case's overlap check measures a keybed as it is drawn: keys × width across, rows down (clamped as above) */
DEFAULT_SPANS.set(Keybed, (p) => {
  const profile = (p.profile as KeybedProps["profile"]) ?? "piano", keys = Number(p.keys ?? 8)
  const w = profile === "pill" || profile === "rubber" || !WIDTHS.includes(Number(p.width)) ? 1 : Number(p.width)
  const rows = rowsOf(profile, p.rows == null ? undefined : Number(p.rows)).tall
  return `${keys * w}x${rows}` as `${number}x${number}`
})
