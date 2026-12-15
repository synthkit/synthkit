/* SynthKit sounds: a synth voice for keys and drums for pads, made in the browser with Web Audio. No samples to
   load and no library. Every setting runs 0 to 100, as a Dial or Fader gives it, so a part's value goes straight in.

     const synth = useSynth({ cutoff: filter, glide })
     <Keybed onNoteChange={(note, down, midi) => (down ? synth.noteOn(midi) : synth.noteOff(midi))} />

     const drums = useDrums()
     <Pad onPressedChange={(down, velocity) => down && drums.play("kick", velocity)} />

   Both share the page's one audio context with the parts' clicks (audioContext in lib/synthkit). Audio starts on the
   first note, which always comes from a press, so the browser allows it.

   A note or a hit plays at once, or at a time you give it on that context's clock, so a sequence keeps time:

     const t = audioContext()!.currentTime
     drums.play("kick", 1, t + 0.5)   // half a second from now

   useSteps is a step clock that does that for you, one sixteenth at a time, for a step sequencer:

     const step = useSteps({ playing, tempo: 120, onStep: (i, time) => pattern[i] && drums.play("kick", 1, time) }) */
import * as React from "react"
import { audioContext } from "@/lib/synthkit"

/* ---------- 0–100 to sound: each curve set so equal turns sound like equal steps ---------- */
const clamp = (v: number) => Math.min(100, Math.max(0, v))
/** 80 Hz to 16 kHz, evenly by ear. */
const toCutoff = (v: number) => 80 * 200 ** (clamp(v) / 100)
/** A gentle slope to a sharp peak. */
const toQ = (v: number) => 0.5 + (clamp(v) / 100) ** 2 * 14
/** 1 ms to 1 s. */
const toAttack = (v: number) => 0.001 * 1000 ** (clamp(v) / 100)
/** 20 ms to 3 s. */
const toRelease = (v: number) => 0.02 * 150 ** (clamp(v) / 100)
/** None to half a second. */
const toGlide = (v: number) => (clamp(v) / 100) * 0.5
/** Silent at 0; loudness grows evenly. */
const toGain = (v: number) => (clamp(v) / 100) ** 2
/** Two semitones down at 0 to two up at 100, in cents. 50 is in tune. */
const toBend = (v: number) => ((clamp(v) - 50) / 50) * 200
/** No vibrato to 50 cents either way, in cents. */
const toMod = (v: number) => (clamp(v) / 100) * 50
/** In tune to 50 cents apart. */
const toDetune = (v: number) => (clamp(v) / 100) * 50
/** None to four octaves over the cutoff. */
const toEnv = (v: number) => (clamp(v) / 100) * 4
/** 20 ms to 2 s. */
const toDecay = (v: number) => 0.02 * 100 ** (clamp(v) / 100)
/** 2 Hz to 10 Hz. */
const toRate = (v: number) => 2 * 5 ** (clamp(v) / 100)
/** Each wave's level, so all four sound about as loud as each other through the filter across the keys: a triangle or
 *  sine carries its energy low, where the ear hears less, and a square carries more than a saw. Measured, not a prop. */
const TRIM: Record<Wave, number> = { sine: 1.6, triangle: 1.7, square: 0.7, saw: 1 }
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

export type Wave = "sine" | "triangle" | "square" | "saw"

export type SynthProps = {
  /** Sets the oscillator's wave shape, from soft to bright, as sine, triangle, square or saw. Each plays at about the
   *  same loudness, so changing it changes the tone, not the level. Default: saw. */
  wave?: Wave
  /** Sets how far apart the two oscillators are tuned, from 0 (in tune) to 100 (50 cents apart). Default: 14, 7 cents. */
  detune?: number
  /** Sets the cutoff of the low-pass filter, from 0 (80 Hz) to 100 (16 kHz). Default: 60. */
  cutoff?: number
  /** Sets the peak at the filter's cutoff, from 0 (a Q of 0.5) to 100 (a Q of 14.5). Default: 20. */
  resonance?: number
  /** Sets how long a note takes to reach full level, from 0 (1 ms) to 100 (1 s). Default: 2. */
  attack?: number
  /** Sets how long a note rings after its key comes up, from 0 (20 ms) to 100 (3 s). Default: 35. */
  release?: number
  /** Sets how long the pitch slides from one note to the next, from 0 (no slide) to 100 (0.5 s). Default: 0. */
  glide?: number
  /** Sets how far the filter opens as each note starts, from 0 (not at all) to 100 (four octaves over the cutoff).
   *  It closes back to the cutoff over the decay. Default: 0. */
  envelope?: number
  /** Sets how long the filter takes to close back to the cutoff after a note starts, from 0 (20 ms) to 100 (2 s).
   *  Default: 30, about 80 ms. */
  decay?: number
  /** Sets the synth's level, from 0 (silent) to 100. Default: 70. */
  level?: number
  /** Bends the pitch, from 0 (two semitones down) through 50 (in tune) to 100 (two semitones up). Default: 50. */
  bend?: number
  /** Sets the depth of the vibrato, a wobble in pitch, from 0 (none) to 100 (50 cents either way). Default: 0. */
  mod?: number
  /** Sets how fast the vibrato wobbles, from 0 (2 Hz) to 100 (10 Hz). Default: 60, about 5 Hz. */
  rate?: number
  /** Sets how many notes can sound at once. A note past that stops the oldest. Default: 8. */
  voices?: number
}

export type Synth = {
  /** Starts a note by MIDI number (60 is middle C), at a velocity from 0 to 1. `when` starts it at a time on the audio
      context's clock, in seconds, in place of at once. */
  noteOn: (midi: number, velocity?: number, when?: number) => void
  /** Lets a note go: it rings for the release. `when` lets it go at a time on the audio context's clock. */
  noteOff: (midi: number, when?: number) => void
  /** Lets every note go. */
  allOff: () => void
  /** Changes settings while it plays. */
  set: (props: SynthProps) => void
  /** Stops it and frees its audio. */
  dispose: () => void
}

const SYNTH: Required<SynthProps> = { wave: "saw", detune: 14, cutoff: 60, resonance: 20, attack: 2, release: 35, glide: 0, envelope: 0, decay: 30, level: 70, bend: 50, mod: 0, rate: 60, voices: 8 }

/** A polyphonic synth voice: two oscillators, the second tuned a little apart, through one low-pass filter that every
    note shares, so a filter envelope opens it for all of them. */
export function createSynth(props: SynthProps = {}): Synth {
  let s = { ...SYNTH, ...props }
  const held = new Map<number, { oscs: OscillatorNode[]; amp: GainNode; started: number }>()
  let last: number | null = null
  let out: { filter: BiquadFilterNode; gain: GainNode; bend: ConstantSourceNode; lfo: OscillatorNode; depth: GainNode } | null = null

  /* One filter and level for every note, and one bend and one vibrato, in cents, that every oscillator's detune follows. */
  const chain = (ac: AudioContext) => {
    if (out) return out
    const filter = ac.createBiquadFilter(), gain = ac.createGain()
    filter.type = "lowpass"; filter.frequency.value = toCutoff(s.cutoff); filter.Q.value = toQ(s.resonance)
    gain.gain.value = toGain(s.level) * 0.5 * TRIM[s.wave]
    filter.connect(gain).connect(ac.destination)
    const bend = ac.createConstantSource(); bend.offset.value = toBend(s.bend); bend.start()
    const lfo = ac.createOscillator(), depth = ac.createGain()
    lfo.frequency.value = toRate(s.rate); depth.gain.value = toMod(s.mod); lfo.connect(depth); lfo.start()
    return (out = { filter, gain, bend, lfo, depth })
  }
  const stop = (midi: number, at: number, release: number) => {
    const v = held.get(midi); if (!v) return
    held.delete(midi)
    const ac = audioContext(), g = v.amp.gain
    /* at once: hold the level it has reached. Ahead of time: the level it will have reached by then, which only the
       browser knows, so its envelope is left to run up to `at` */
    if (!ac || at <= ac.currentTime + 0.005) { g.cancelScheduledValues(at); g.setValueAtTime(g.value, at) }
    else if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(at)
    else g.cancelScheduledValues(at)
    g.setTargetAtTime(0, at, release / 4)
    v.oscs.forEach((o) => o.stop(at + release + 0.05))
  }

  return {
    noteOn(midi, velocity = 1, when) {
      const ac = audioContext(); if (!ac) return
      if (ac.state === "suspended") ac.resume()
      const { filter, bend, depth } = chain(ac), now = Math.max(ac.currentTime, when ?? 0)
      if (held.has(midi)) stop(midi, now, 0.01)
      if (held.size >= s.voices) { const oldest = [...held.entries()].sort((a, b) => a[1].started - b[1].started)[0]; stop(oldest[0], now, 0.01) }
      const amp = ac.createGain(); amp.gain.value = 0; amp.connect(filter)
      const to = hz(midi), from = last != null && s.glide > 0 ? hz(last) : to
      const oscs = [0, toDetune(s.detune)].map((cents) => {
        const o = ac.createOscillator()
        o.type = s.wave === "saw" ? "sawtooth" : s.wave
        o.detune.value = cents
        o.frequency.setValueAtTime(from, now)
        if (from !== to) o.frequency.exponentialRampToValueAtTime(to, now + toGlide(s.glide))
        bend.connect(o.detune); depth.connect(o.detune)
        o.onended = () => { bend.disconnect(o.detune); depth.disconnect(o.detune) }
        o.connect(amp); o.start(now)
        return o
      })
      const peak = 0.35 * Math.max(0.05, Math.min(1, velocity))
      amp.gain.setValueAtTime(0, now)
      amp.gain.linearRampToValueAtTime(peak, now + toAttack(s.attack))
      amp.gain.setTargetAtTime(peak * 0.7, now + toAttack(s.attack), 0.2)
      /* the filter envelope: open by `envelope` at the start, then close back to the cutoff over the decay */
      if (s.envelope > 0) {
        const f = filter.frequency, base = toCutoff(s.cutoff)
        f.cancelScheduledValues(now)
        f.setValueAtTime(Math.min(18000, base * 2 ** toEnv(s.envelope)), now)
        f.setTargetAtTime(base, now, toDecay(s.decay) / 3)
      }
      held.set(midi, { oscs, amp, started: now })
      last = midi
    },
    noteOff(midi, when) { const ac = audioContext(); if (ac) stop(midi, Math.max(ac.currentTime, when ?? 0), toRelease(s.release)) },
    allOff() { const ac = audioContext(); if (ac) [...held.keys()].forEach((m) => stop(m, ac.currentTime, toRelease(s.release))) },
    set(next) {
      const cutoff = s.cutoff
      s = { ...s, ...next }
      const ac = audioContext(); if (!ac || !out) return
      const t = ac.currentTime
      /* only when the cutoff moves, so a change to anything else leaves a filter envelope that is running alone */
      if (s.cutoff !== cutoff) out.filter.frequency.setTargetAtTime(toCutoff(s.cutoff), t, 0.02)
      out.filter.Q.setTargetAtTime(toQ(s.resonance), t, 0.02)
      out.gain.gain.setTargetAtTime(toGain(s.level) * 0.5 * TRIM[s.wave], t, 0.02)
      out.bend.offset.setTargetAtTime(toBend(s.bend), t, 0.01)
      out.depth.gain.setTargetAtTime(toMod(s.mod), t, 0.02)
      out.lfo.frequency.setTargetAtTime(toRate(s.rate), t, 0.02)
      const type = s.wave === "saw" ? "sawtooth" : s.wave
      held.forEach((v) => v.oscs.forEach((o, i) => { o.type = type; if (i) o.detune.setTargetAtTime(toDetune(s.detune), t, 0.02) }))
    },
    dispose() {
      const ac = audioContext()
      if (ac) [...held.keys()].forEach((m) => stop(m, ac.currentTime, 0.01))
      if (out) { const o = out; setTimeout(() => { o.filter.disconnect(); o.gain.disconnect(); o.bend.stop(); o.lfo.stop(); o.depth.disconnect() }, 100) }
      out = null
    },
  }
}

/* ---------- drums: synthesized, no samples ---------- */
/** The nine drums, in the order a pad grid lists them: the four of a basic kit, then the rest. */
export const DRUMS = ["kick", "snare", "hat", "clap", "tom", "open", "rim", "ride", "crash"] as const
export type Drum = (typeof DRUMS)[number]

export type DrumsProps = {
  /** Sets the kit's pitch, from 0 (an octave down) to 100 (an octave up). Default: 50. */
  tune?: number
  /** Sets how long each drum rings, from 0 (0.4 times its usual length) to 100 (1.6 times). Default: 50. */
  decay?: number
  /** Sets the kit's level, from 0 (silent) to 100. Default: 70. */
  level?: number
}

export type Drums = {
  /** Plays one drum at a velocity from 0 to 1. `when` plays it at a time on the audio context's clock, in seconds, in
      place of at once. */
  play: (drum: Drum, velocity?: number, when?: number) => void
  /** Changes settings while it plays. */
  set: (props: DrumsProps) => void
  /** Frees its audio. */
  dispose: () => void
}

const DRUMS_DEFAULT: Required<DrumsProps> = { tune: 50, decay: 50, level: 70 }
/** The hat's six pitches, as multiples of 40 Hz: close enough to clash, never in tune, so they ring like metal. */
const HAT_RATIOS = [2, 3, 4.16, 5.43, 6.79, 8.21]
const noiseFor = new WeakMap<AudioContext, AudioBuffer>()
/** One second of white noise per context, shared by every hit. */
function noise(ac: AudioContext) {
  let b = noiseFor.get(ac)
  if (!b) { b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noiseFor.set(ac, b) }
  return b
}

/** Drums: kick, snare, closed and open hat, clap, tom, rim, ride and crash, each made fresh on every hit. A closed hat
    cuts an open one short, as on a real hi-hat. */
export function createDrums(props: DrumsProps = {}): Drums {
  let s = { ...DRUMS_DEFAULT, ...props }
  let bus: GainNode | null = null
  const out = (ac: AudioContext) => {
    if (!bus) { bus = ac.createGain(); bus.gain.value = toGain(s.level); bus.connect(ac.destination) }
    return bus
  }
  /** An envelope that hits at `peak` and falls away over `len` seconds. */
  const env = (ac: AudioContext, at: number, peak: number, len: number) => {
    const g = ac.createGain(); g.gain.setValueAtTime(peak, at); g.gain.exponentialRampToValueAtTime(0.001, at + len); return g
  }
  const burst = (ac: AudioContext, at: number, len: number, type: BiquadFilterType, freq: number, q: number, peak: number, dest: AudioNode) => {
    const src = ac.createBufferSource(); src.buffer = noise(ac)
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q
    const g = env(ac, at, peak, len)
    src.connect(f).connect(g).connect(dest); src.start(at); src.stop(at + len + 0.02)
  }
  /** Metal, as analog machines make it: six square waves at clashing pitches, a band of their highs, a ring of `len`. */
  const metal = (ac: AudioContext, at: number, len: number, band: number, high: number, peak: number, pitch: number, dest: AudioNode) => {
    const sum = ac.createGain(); sum.gain.value = 0.6
    const b = ac.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = band * pitch; b.Q.value = 0.8
    const h = ac.createBiquadFilter(); h.type = "highpass"; h.frequency.value = high * pitch
    const g = env(ac, at, peak, len)
    sum.connect(b).connect(h).connect(g).connect(dest)
    HAT_RATIOS.forEach((r) => { const o = ac.createOscillator(); o.type = "square"; o.frequency.value = 40 * r * pitch; o.connect(sum); o.start(at); o.stop(at + len + 0.02) })
    return g
  }
  /** A pitched body that drops from `from` to `to` Hz over `drop` seconds and dies over `len`. */
  const body = (ac: AudioContext, at: number, type: OscillatorType, from: number, to: number, drop: number, len: number, peak: number, dest: AudioNode) => {
    const o = ac.createOscillator(); o.type = type
    o.frequency.setValueAtTime(from, at); if (to !== from) o.frequency.exponentialRampToValueAtTime(to, at + drop)
    const g = env(ac, at, peak, len); o.connect(g).connect(dest); o.start(at); o.stop(at + len + 0.02)
  }
  /** The open hat still ringing, so a closed hat can cut it: the gain both its layers run through. */
  let open: GainNode | null = null

  return {
    play(drum, velocity = 1, when) {
      const ac = audioContext(); if (!ac) return
      if (ac.state === "suspended") ac.resume()
      const at = Math.max(ac.currentTime + 0.002, when ?? 0), dest = out(ac)
      const v = Math.max(0.05, Math.min(1, velocity)), pitch = 2 ** ((s.tune - 50) / 50), long = 0.4 + (s.decay / 100) * 1.2
      if (drum === "kick") {
        body(ac, at, "sine", 150 * pitch, 45 * pitch, 0.12, 0.45 * long, 0.75 * v, dest)
        burst(ac, at, 0.01, "highpass", 3000, 0.7, 0.25 * v, dest)
      } else if (drum === "snare") {
        body(ac, at, "triangle", 190 * pitch, 190 * pitch, 0, 0.1 * long, 0.35 * v, dest)
        burst(ac, at, 0.18 * long, "highpass", 1200 * pitch, 0.7, 0.5 * v, dest)
      } else if (drum === "hat") {
        /* metal with a bed of bright noise under it: the metal alone has its energy so high and so brief that it is
           all but silent beside the snare */
        if (open) { open.gain.cancelScheduledValues(at); open.gain.setTargetAtTime(0, at, 0.006); open = null }
        metal(ac, at, 0.1 * long, 10000, 7000, 0.4 * v, pitch, dest)
        burst(ac, at, 0.1 * long, "highpass", 7000 * pitch, 0.7, 0.5 * v, dest)
      } else if (drum === "open") {
        if (open) { open.gain.cancelScheduledValues(at); open.gain.setTargetAtTime(0, at, 0.006) }
        /* both layers through one gain, so a closed hat cuts them together */
        const ring = ac.createGain(); ring.connect(dest); open = ring
        metal(ac, at, 0.45 * long, 10000, 7000, 0.35 * v, pitch, ring)
        burst(ac, at, 0.45 * long, "highpass", 7000 * pitch, 0.7, 0.4 * v, ring)
      } else if (drum === "clap") {
        /* three quick hands, then the room */
        ;[0, 0.011, 0.022].forEach((d) => burst(ac, at + d, 0.012, "bandpass", 1150 * pitch, 1.2, 1.6 * v, dest))
        burst(ac, at + 0.03, 0.16 * long, "bandpass", 1150 * pitch, 1.2, 1.2 * v, dest)
      } else if (drum === "tom") {
        body(ac, at, "sine", 220 * pitch, 110 * pitch, 0.18, 0.4 * long, 0.7 * v, dest)
        burst(ac, at, 0.012, "lowpass", 2500, 0.7, 0.15 * v, dest)
      } else if (drum === "rim") {
        /* wood on metal: a high, hollow tone and a crack of noise, gone in a blink */
        body(ac, at, "triangle", 1700 * pitch, 1700 * pitch, 0, 0.03, 0.55 * v, dest)
        burst(ac, at, 0.012, "bandpass", 3200 * pitch, 2, 0.6 * v, dest)
      } else if (drum === "ride") {
        /* a darker, longer metal with a bell in it */
        metal(ac, at, 1.1 * long, 5500, 3500, 0.3 * v, pitch, dest)
        body(ac, at, "sine", 720 * pitch, 720 * pitch, 0, 0.5 * long, 0.08 * v, dest)
      } else {
        /* a crash: a wash of noise over metal, ringing long */
        metal(ac, at, 1.2 * long, 8000, 4000, 0.35 * v, pitch, dest)
        burst(ac, at, 1.3 * long, "highpass", 4500 * pitch, 0.5, 0.35 * v, dest)
      }
    },
    set(next) {
      s = { ...s, ...next }
      const ac = audioContext(); if (ac && bus) bus.gain.setTargetAtTime(toGain(s.level), ac.currentTime, 0.02)
    },
    dispose() { if (bus) { const b = bus; setTimeout(() => b.disconnect(), 2000) } bus = null },
  }
}

/* ---------- hooks: one instrument for the life of a component, its settings kept in step with props ---------- */
function useInstrument<P, I extends { set: (p: P) => void; dispose: () => void }>(make: (p: P) => I, props: P): I {
  const ref = React.useRef<I | null>(null)
  const latest = React.useRef(props); latest.current = props
  const get = () => (ref.current ??= make(latest.current))
  /* a stable object, so a handler written once keeps working; after a dispose (React's dev double mount) it remakes */
  const api = React.useMemo(() => new Proxy({} as I, { get: (_, k) => (get() as any)[k] }), [])
  React.useEffect(() => { ref.current?.set(props) }, [JSON.stringify(props)])
  React.useEffect(() => () => { ref.current?.dispose(); ref.current = null }, [])
  return api
}

/** A synth voice that lives as long as the component, its settings following `props`. */
export function useSynth(props: SynthProps = {}): Synth {
  return useInstrument(createSynth, props)
}

/** Drums that live as long as the component, their settings following `props`. */
export function useDrums(props: DrumsProps = {}): Drums {
  return useInstrument(createDrums, props)
}

/* ---------- a step clock, to play a pattern in time ---------- */
/** How far ahead notes are given to the audio clock, and how often, in seconds. */
const AHEAD = 0.12, EVERY = 0.025

export type StepsProps = {
  /** Runs the steps while true, starting from the first. */
  playing: boolean
  /** Sets the tempo, in beats a minute, four steps to a beat. It follows changes as it plays. Default: 120. */
  tempo?: number
  /** Sets how many sixteenth-note steps it runs before it goes round. Default: 16, one bar. */
  steps?: number
  /** Goes round again at the end. With false, it runs the steps once, then calls onEnd. Default: true. */
  loop?: boolean
  /** Runs a little before each step sounds, with the step, its start time on the audio clock and its length in
      seconds. Play the step's notes here, at that time. */
  onStep: (step: number, time: number, length: number) => void
  /** Runs when the steps end, with loop set to false. */
  onEnd?: () => void
}

/** A step clock: calls `onStep` for each sixteenth while `playing`, a little ahead of its time on the audio clock, so
    what you play there keeps time. Returns the step that sounds now, or −1 when stopped.

      const drums = useDrums()
      const step = useSteps({ playing, onStep: (i, time) => i % 4 === 0 && drums.play("kick", 1, time) }) */
export function useSteps({ playing, tempo = 120, steps = 16, loop = true, onStep, onEnd }: StepsProps) {
  const [step, setStep] = React.useState(-1)
  const live = React.useRef({ tempo, steps, loop, onStep, onEnd }); live.current = { tempo, steps, loop, onStep, onEnd }
  React.useEffect(() => {
    if (!playing) return
    const ac = audioContext(); if (!ac) return
    if (ac.state === "suspended") ac.resume()
    let i = 0, t = ac.currentTime + 0.06, endAt = 0, raf = 0
    const shown: { i: number; at: number }[] = []
    const tick = () => {
      const now = ac.currentTime
      if (t < now - 0.2) t = now + 0.05 // the page slept: pick the beat up from here, not from where it stalled
      while (!endAt && t < now + AHEAD) {
        if (i >= live.current.steps) { if (live.current.loop) i = 0; else { endAt = t; break } }
        const len = 60 / live.current.tempo / 4
        live.current.onStep(i, t, len); shown.push({ i, at: t })
        t += len; i++
      }
    }
    const draw = () => {
      const now = ac.currentTime
      let last = -1
      while (shown.length && shown[0].at <= now) last = shown.shift()!.i
      if (last >= 0) setStep(last)
      if (endAt && now >= endAt) { live.current.onEnd?.(); return }
      raf = requestAnimationFrame(draw)
    }
    tick()
    const timer = setInterval(tick, EVERY * 1000)
    raf = requestAnimationFrame(draw)
    return () => { clearInterval(timer); cancelAnimationFrame(raf); setStep(-1) }
  }, [playing])
  return step
}
