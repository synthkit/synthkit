/* The loop the docs' demos play: four bars of our own, on four tracks (drums, bass, chords, lead), made with
   lib/sounds and nothing else. It is docs code, not part of the registry. Each note is given its start time on the
   audio context's clock a little ahead, so the beat keeps time whatever the page is doing.

     const { step, bar, beat } = useGroove({ playing, tempo, levels })

   `levels` are the four tracks' levels, 0 to 100, as four faders give them. */
import * as React from "react"
import { createSynth, createDrums, useSteps, type Synth, type SynthProps, type Drum } from "@/lib/sounds"

/** The four tracks, in fader order. */
export const TRACKS = ["Drums", "Bass", "Chords", "Lead"] as const
/** Sixteenth notes in the loop: four bars of sixteen. */
export const STEPS = 64

type Hit = [step: number, drum: Drum, velocity: number]
/** A note: where it starts, its pitch, how many sixteenths it lasts, how hard, and whether the pitch slides into it. */
type Note = [step: number, midi: number, steps: number, velocity?: number, slide?: boolean]
type Song = {
  drums: Hit[]; bass: Note[]; chords: Note[]; lead: Note[]
  voices: { bass: SynthProps; chords: SynthProps; lead: SynthProps }
  /** How late each offbeat sixteenth plays, as a part of a sixteenth: 0 is straight. */
  swing: number
  /** What a fader at 100 means for each track, so the four sit together and the mix stays clear of clipping. */
  trim: [number, number, number, number]
}

/* ---- writing a loop down ---- */
const VEL: Record<string, number> = { X: 1, x: 0.75, o: 0.5, "-": 0.3 }
/** One drum over the four bars, a character a sixteenth: X hard, x firm, o soft, - ghost, . rest. One bar repeats. */
const hits = (drum: Drum, ...bars: string[]): Hit[] => [0, 1, 2, 3].flatMap((b) => [...bars[b % bars.length]].flatMap((c, s): Hit[] => (VEL[c] ? [[b * 16 + s, drum, VEL[c]]] : [])))
/** A bar's notes moved to bar `bar` (from 0) and up `up` semitones. */
const inBar = (bar: number, notes: Note[], up = 0): Note[] => notes.map(([s, m, n, v, sl]): Note => [bar * 16 + s, m + up, n, v, sl])
/** Several pitches as one chord. */
const chord = (step: number, pitches: number[], steps: number, velocity = 1): Note[] => pitches.map((m): Note => [step, m, steps, velocity])
/* ---- the loop: acid in A. One root, a sixteenth-note bass line with slides and accents through a resonant filter,
   under a four-to-the-floor kick with open hats on the offbeat. Chords stab on the offbeat in every bar; the lead is
   a few high blips a bar. ---- */
/** The tempo it is written for. The demos start here. */
export const TEMPO = 126
const ACID_BAR: Note[] = [[0, 33, 1, 1], [1, 33, 1, 0.55], [2, 45, 1, 0.8], [3, 33, 1, 0.55], [5, 36, 1, 1], [6, 33, 1, 0.55], [7, 45, 2, 0.9, true], [9, 33, 1, 0.55], [10, 40, 1, 1], [11, 33, 1, 0.55], [12, 45, 1, 0.8]]
const AM7 = [57, 60, 64, 67], AM9 = [59, 60, 64, 67], AM7_UP = [60, 64, 67, 69]
const SONG: Song = {
  drums: [
    ...hits("kick", "X...X...X...X..."),
    ...hits("clap", "....X.......X...", "....X.......X..o"),
    ...hits("hat", "o.-.o.-.o.-.o.-."),
    ...hits("open", "..x...x...x...x."),
    ...hits("rim", "...o.......o....", "...o......o..o.."),
    ...hits("tom", "................", "................", "................", "..........x..x.o"),
  ],
  bass: [
    ...[0, 1, 2].flatMap((b) => inBar(b, [...ACID_BAR, [14, 43, 1, 1, true], [15, 36, 1, 0.7, true]])),
    ...inBar(3, [...ACID_BAR.slice(0, 10), [12, 48, 1, 1], [13, 45, 1, 0.7, true], [14, 43, 1, 0.9, true], [15, 40, 1, 0.8, true]]),
  ],
  /* an offbeat stab in every bar: A minor seventh, a ninth in bar three, and a higher voicing to close */
  chords: [
    ...inBar(0, [...chord(6, AM7, 1, 0.9), ...chord(14, AM7, 1, 0.6)]),
    ...inBar(1, [...chord(6, AM7, 1, 0.9), ...chord(9, AM7, 2, 0.7)]),
    ...inBar(2, [...chord(6, AM9, 1, 0.9), ...chord(14, AM9, 1, 0.6)]),
    ...inBar(3, [...chord(6, AM7_UP, 1, 0.9), ...chord(9, AM7_UP, 2, 0.7), ...chord(12, AM7_UP, 1, 0.6)]),
  ],
  lead: [...inBar(0, [[3, 81, 1], [11, 79, 1, 0.8]]), ...inBar(1, [[3, 81, 1], [11, 79, 1, 0.8]]), ...inBar(2, [[3, 81, 1], [11, 79, 1, 0.8], [14, 84, 1, 0.9]]), ...inBar(3, [[3, 81, 1], [6, 84, 1, 0.8], [11, 88, 1], [14, 84, 1, 0.7]])],
  voices: {
    bass: { wave: "saw", detune: 0, cutoff: 46, resonance: 74, attack: 0, release: 8, voices: 1 },
    chords: { wave: "saw", detune: 22, cutoff: 46, resonance: 25, attack: 0, release: 34, voices: 6 },
    lead: { wave: "square", detune: 4, cutoff: 66, resonance: 30, attack: 0, release: 16, voices: 2 },
  },
  swing: 0, trim: [0.69, 0.9, 0.69, 0.71],
}

const by = <T extends [number, ...unknown[]]>(list: T[]) => { const at: T[][] = Array.from({ length: STEPS }, () => []); list.forEach((e) => at[e[0]].push(e)); return at }
/** How hard each track starts something on a sixteenth, 0 to 1: drums, bass, chords and lead, the hardest hit or note
 *  on each. A level meter reads its jumps; −1 (stopped) is silence. */
export function hitsAt(step: number): [number, number, number, number] {
  if (step < 0) return [0, 0, 0, 0]
  const top = (vs: number[]) => vs.reduce((a, b) => Math.max(a, b), 0)
  return [
    top(SONG.drums.filter((h) => h[0] === step).map((h) => h[2])),
    top(SONG.bass.filter((n) => n[0] === step).map((n) => n[3] ?? 1)),
    top(SONG.chords.filter((n) => n[0] === step).map((n) => n[3] ?? 1)),
    top(SONG.lead.filter((n) => n[0] === step).map((n) => n[3] ?? 1)),
  ]
}

/** How long a slide takes, as a synth's glide setting. */
const SLIDE = 14

function makeVoices(song: Song = SONG) {
  const drums = createDrums(), bass = createSynth(song.voices.bass), chords = createSynth(song.voices.chords), lead = createSynth(song.voices.lead)
  const hitsAt = by(song.drums)
  const synths: [Synth, Note[][]][] = [[bass, by(song.bass)], [chords, by(song.chords)], [lead, by(song.lead)]]
  /** Notes that have started and are waiting for their end to come near enough to schedule. */
  let offs: { synth: Synth; midi: number; at: number }[] = []
  /** True while a demo sets the bass's glide itself, so the loop's own slides stand down. */
  let ownGlide = false
  return {
    set(levels: number[], bassProps?: SynthProps) {
      ownGlide = !!bassProps?.glide
      drums.set({ level: (levels[0] ?? 0) * song.trim[0] })
      bass.set({ ...song.voices.bass, ...bassProps, level: (levels[1] ?? 0) * song.trim[1] })
      chords.set({ level: (levels[2] ?? 0) * song.trim[2] })
      lead.set({ level: (levels[3] ?? 0) * song.trim[3] })
    },
    /** Starts everything on one sixteenth, at `t`, each sixteenth lasting `len` seconds. */
    step(i: number, t: number, len: number) {
      hitsAt[i].forEach(([, d, v]) => drums.play(d, v, t))
      synths.forEach(([synth, at]) => at[i].forEach(([, midi, n, v, slide]) => {
        /* a slide is the synth's glide, set for this one note; a note that slides also runs into the next */
        if (synth === bass && !ownGlide) bass.set({ glide: slide ? SLIDE : 0 })
        synth.noteOn(midi, v ?? 1, t)
        offs.push({ synth, midi, at: t + n * len * (slide ? 1.05 : 0.8) })
      }))
    },
    /** Ends the notes whose end falls before `until`. */
    release(until: number) {
      offs = offs.filter((o) => { if (o.at >= until) return true; o.synth.noteOff(o.midi, o.at); return false })
    },
    stop() { offs = []; synths.forEach(([s]) => s.allOff()) },
    dispose() { drums.dispose(); synths.forEach(([s]) => s.dispose()) },
  }
}

export type GrooveProps = {
  /** Runs the loop from its first bar while true. */
  playing: boolean
  /** Beats a minute. It follows changes as it plays. */
  tempo?: number
  /** The four tracks' levels, 0 to 100: drums, bass, chords, lead. */
  levels?: number[]
  /** Goes round again at the end. False plays the four bars once, then calls `onEnd`. */
  loop?: boolean
  /** Settings for the bass voice, such as its cutoff, in place of its own. */
  bass?: SynthProps
  /** Runs when the four bars end with `loop` false. */
  onEnd?: () => void
}

const LEVELS = [80, 80, 80, 80]
/** Plays the loop while `playing`. Returns the sixteenth that sounds now (−1 when stopped), and its bar and beat from 1. */
export function useGroove({ playing, tempo = TEMPO, levels = LEVELS, loop = true, bass, onEnd }: GrooveProps) {
  const mix = React.useRef({ levels, bass }); mix.current = { levels, bass }
  const voices = React.useRef<ReturnType<typeof makeVoices> | null>(null)

  React.useEffect(() => { voices.current?.set(levels, bass) }, [levels.join(), JSON.stringify(bass)])
  React.useEffect(() => () => { voices.current?.dispose(); voices.current = null }, [])
  /* the voices are made on the first play, and let go of their notes on each stop */
  React.useEffect(() => {
    if (!playing) return
    const v = (voices.current ??= makeVoices()); v.set(mix.current.levels, mix.current.bass)
    return () => v.stop()
  }, [playing])

  const step = useSteps({
    playing, tempo, steps: STEPS, loop, onEnd,
    onStep: (i, t, len) => {
      const v = voices.current; if (!v) return
      v.release(t + len) // end the notes due before the next step
      v.step(i, t + (i % 2 ? SONG.swing * len : 0), len)
    },
  })
  return { step, bar: step < 0 ? 0 : Math.floor(step / 16) + 1, beat: step < 0 ? 0 : Math.floor((step % 16) / 4) + 1 }
}
