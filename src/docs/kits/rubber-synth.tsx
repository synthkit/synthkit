/* ---------------- IN-5 Rubber synth ----------------
   Our own pocket lead synth, with a beat to play over: one voice, played on a rubber keybed and a Stick, with chords
   and an arpeggiator. Each end is a bookend of two circles: a speaker grille over the Stick on the left, and one
   over Cutoff, the one big knob, on the right. Over the keys, one cell over each, the panel speaks two languages:
   black rubber keys for choices (Tri, Sqr and Saw, the chosen one lit; Chord, Hold, Arp and Beat) either side of
   the small fluted knobs grouped in the middle (Res, Env, Glide, Tempo, Octave), with Power at the end. There is no
   screen: the light bar in each key shows the note that sounds, and the keys print their octave.
   It plays through lib/sounds. One step clock (useSteps) runs the beat and the arpeggiator together, giving each
   sixteenth its time on the audio clock, so they keep time. With Chord, a key plays a minor chord on its note; Arp
   plays the notes in play, low to high; Hold keeps them after the keys come up, and through a change of octave. It
   starts with Chord, Hold and Arp on, so one key pressed over the beat keeps a pattern going. The Stick bends the
   pitch side to side and adds vibrato as it is pushed up or down. It is matte Signal, with Signal rubber keys standing up out
   of a Carbon mat level with the case. */
import * as React from "react"
import { Toggle, Key } from "@/components/synthkit/key"
import { Dial } from "@/components/synthkit/dial"
import { Stick, type StickValue } from "@/components/synthkit/stick"
import { Grille } from "@/components/synthkit/grille"
import { Switch } from "@/components/synthkit/switch"
import { Keybed } from "@/components/synthkit/keybed"
import { Case, Pocket } from "@/components/synthkit/case"
import { Stage, type Scene } from "@/components/synthkit/stage"
import { SynthKit, audioContext, type Finish, type Color, type Material } from "@/lib/synthkit"
import { useSynth, useDrums, useSteps, type Wave, type Drum } from "@/lib/sounds"

const WAVES: Record<string, Wave> = { Tri: "triangle", Sqr: "square", Saw: "saw" }
const OCTAVES = [2, 3, 4, 5]
/** Its corner radius in px: half as round again as the 8px default, as moulded rubber is. */
export const RADIUS = 12
/** Tempo runs from 70 beats a minute (0) to 150 (100). The arp steps in sixteenths. */
const bpmOf = (tempo: number) => Math.round(70 + tempo * 0.8)
/** The chord a key plays with Chord on: minor, its root, third and fifth, and the root an octave up. */
const chordOf = (root: number) => [root, root + 3, root + 7, root + 12]
/** The beat, one bar of sixteenths: X hard, x firm, - ghost, . rest. */
const BEAT: [Drum, string][] = [["kick", "X...X...X...X..."], ["clap", "....X.......X..."], ["hat", "-.x.-.x.-.x.-.x."]]
const VEL: Record<string, number> = { X: 1, x: 0.7, "-": 0.35 }

/** `scene` sets the Stage, or `scene={null}` for none. `material`, or `finish` and `color`, set the case and every part
    on it in place of matte Signal. `bedColor` sets the bed's colour. Default: Carbon. `mat` sets the beds as a rubber mat level with the case, or `mat={false}` sunk in as a recess.
    `radius` sets the corner radius in px. `shortcuts` plays the keys from A to ;. */
export function RubberSynth({ scene = "paper", sun, material, finish, color, bedColor, mat = true, radius = RADIUS, shortcuts = true }: { scene?: Scene | null; sun?: number; material?: Material; finish?: Finish; color?: Color; bedColor?: Color; mat?: boolean; radius?: number; shortcuts?: boolean }) {
  const [wave, setWave] = React.useState("Saw")
  const [cutoff, setCutoff] = React.useState(75)
  const [res, setRes] = React.useState(40)
  const [env, setEnv] = React.useState(50)
  const [glide, setGlide] = React.useState(0)
  const [tempo, setTempo] = React.useState(50)
  const [chord, setChord] = React.useState(true)
  const [hold, setHold] = React.useState(true)
  const [arp, setArp] = React.useState(true)
  const [beat, setBeat] = React.useState(false)
  const [stick, setStick] = React.useState<StickValue>({ x: 0, y: 0 })
  const [octave, setOctave] = React.useState(3)
  const [power, setPower] = React.useState(true)
  /* the keys physically down, newest last, and the notes in play: those keys, or with Hold the ones kept */
  const down = React.useRef<number[]>([])
  const [notes, setNotes] = React.useState<number[]>([])
  const [lit, setLit] = React.useState<number[]>([])

  /* the Stick: side to side bends two semitones either way, up or down adds vibrato. Env opens the filter on every note
     and lets it close over a short decay, so each note plucks. Glide slides each note in from the one before, the
     arpeggiator's steps included; it starts at 0, so notes step cleanly until you turn it up. A chord played by hand
     needs four voices; everything else is one. */
  const synth = useSynth({ wave: WAVES[wave], voices: chord && !arp ? 4 : 1, cutoff, resonance: res, envelope: env, decay: 35, glide, release: 25, bend: 50 + stick.x * 50, mod: Math.abs(stick.y) * 100 })
  const drums = useDrums({ level: 60 })
  const live = React.useRef({ notes, chord, arp, beat }); live.current = { notes, chord, arp, beat }

  /* played by hand: the newest key sounds, or its chord; let it go and the one held before it comes back */
  const sound = (n: number[], withChord = chord) => {
    const top = n[n.length - 1]
    synth.allOff()
    if (top == null) { setLit([]); return }
    const play = withChord ? chordOf(top) : [top]
    play.forEach((m) => synth.noteOn(m)); setLit(play)
  }
  const onNote = (midi: number, isDown: boolean) => {
    const wasEmpty = down.current.length === 0
    down.current = isDown ? [...down.current.filter((m) => m !== midi), midi] : down.current.filter((m) => m !== midi)
    let next: number[]
    if (!hold) next = down.current
    else if (!isDown) return
    else next = wasEmpty ? [midi] : [...live.current.notes.filter((m) => m !== midi), midi] // a fresh press starts a new set
    live.current.notes = next; setNotes(next)
    if (!arp) sound(next)
  }
  const setHolding = (on: boolean) => { setHold(on); if (!on) { setNotes(down.current); if (!arp) sound(down.current) } }
  const setArping = (on: boolean) => { setArp(on); synth.allOff(); setLit([]); if (!on) sound(live.current.notes) }
  /* Power: off, every note stops and the kept notes are let go; every part is locked, so its print and light go quiet */
  const setPowered = (on: boolean) => { setPower(on); if (!on) { synth.allOff(); down.current = []; live.current.notes = []; setNotes([]); setLit([]) } }
  const setChording = (on: boolean) => { setChord(on); if (!arp) sound(live.current.notes, on) }
  /* the Octave knob, from octave 2 to 5 in steps of one. With Hold, the notes kept move with the keys, so the same keys stay lit and keep playing an octave away;
     without it, every note stops */
  const shift = (to: number) => {
    const o = Math.min(OCTAVES[OCTAVES.length - 1], Math.max(OCTAVES[0], to))
    if (o === octave) return
    down.current = []; setOctave(o)
    if (!hold) { synth.allOff(); setNotes([]); setLit([]); return }
    const next = live.current.notes.map((m) => m + (o - octave) * 12)
    live.current.notes = next; setNotes(next)
    if (!arp) sound(next)
  }

  /* one clock for the beat and the arpeggiator, so they play in time: it runs while either does. Each sixteenth, the
     beat plays its hits, and the arp its next note, low to high through the notes in play (with Chord, through each
     key's chord). */
  const running = power && arp && notes.length > 0
  const step = React.useRef(0)
  React.useEffect(() => { step.current = 0; if (!running) setLit([]) }, [running])
  useSteps({
    playing: power && (beat || running), tempo: bpmOf(tempo),
    onStep: (i, t, len) => {
      const { notes: n, chord: c, arp: a, beat: b } = live.current
      if (b) BEAT.forEach(([drum, bar]) => VEL[bar[i]] && drums.play(drum, VEL[bar[i]], t))
      if (!a || !n.length) return
      const order = [...new Set(c ? n.flatMap(chordOf) : n)].sort((x, y) => x - y)
      const midi = order[step.current++ % order.length]
      synth.noteOn(midi, 1, t); synth.noteOff(midi, t + len * 0.6)
      const ac = audioContext(); setTimeout(() => live.current.arp && setLit([midi]), Math.max(0, (t - (ac?.currentTime ?? t)) * 1000))
    },
  })

  const surface = material ? { material } : finish || color ? { finish, color } : { finish: "matte" as const, color: "signal" as const }
  /* each corner grows from the radius, so they stay concentric */
  const face = (
    <SynthKit {...surface} style={{ "--sk-radius": `${radius}px` } as React.CSSProperties}>
      <Case aria-label="IN-5 · Rubber synth" {...surface} bedColor={bedColor} mat={mat} cols={17.5} rows={4.25}>
        {/* the bookends, two circles at each end: a speaker grille over the Stick, and one over Cutoff */}
        <Grille at="1,1" span="2x2" shape="round" pattern="rings" flush />
        <Stick at="1,3.25" span="2x2" flush label="Pitch" value={stick} onValueChange={setStick} disabled={!power} />
        <Grille at="16.5,1" span="2x2" shape="round" pattern="rings" flush />
        <Dial at="16.5,3.25" span="2x2" flush knob="fluted" cap="carbon" labelAt="bottom" label="Cutoff" value={cutoff} onValueChange={setCutoff} disabled={!power} />

        {/* the top row, as wide as the keys, one cell for each control: keys for choices either side of the knobs for
            amounts, grouped in the middle, and Power at the end */}
        <Pocket at="3.25,1.125" span="3x0.75">
          {Object.keys(WAVES).map((w) => <Key key={w} span="1x0.75" profile="rubber" color="carbon" tone="active" legend={w} aria-label={`Wave ${w}`} lit={wave === w} onClick={() => setWave(w)} disabled={!power} />)}
        </Pocket>
        <Dial at="6.25,1" flush knob="fluted" labelAt="bottom" label="Res" value={res} onValueChange={setRes} disabled={!power} />
        <Dial at="7.25,1" flush knob="fluted" labelAt="bottom" label="Env" value={env} onValueChange={setEnv} disabled={!power} />
        <Dial at="8.25,1" flush knob="fluted" labelAt="bottom" label="Glide" value={glide} onValueChange={setGlide} disabled={!power} />
        <Dial at="9.25,1" flush knob="fluted" labelAt="bottom" label="Tempo" value={tempo} onValueChange={setTempo} disabled={!power} />
        <Dial at="10.25,1" flush knob="fluted" labelAt="bottom" label="Octave" min={2} max={5} step={1} value={octave} onValueChange={shift} disabled={!power} />
        <Pocket at="11.25,1.125" span="4x0.75">
          <Toggle span="1x0.75" profile="rubber" color="carbon" tone="active" legend="Chord" pressed={chord} onPressedChange={setChording} disabled={!power} />
          <Toggle span="1x0.75" profile="rubber" color="carbon" tone="active" legend="Hold" pressed={hold} onPressedChange={setHolding} disabled={!power} />
          <Toggle span="1x0.75" profile="rubber" color="carbon" tone="active" legend="Arp" pressed={arp} onPressedChange={setArping} disabled={!power} />
          <Toggle span="1x0.75" profile="rubber" color="carbon" tone="active" legend="Beat" pressed={beat} onPressedChange={setBeat} disabled={!power} />
        </Pocket>
        <Switch at="15.25,1" flush cap="cream" label="Power" labelAt="bottom" checked={power} onCheckedChange={setPowered} />

        <Keybed key={octave} at="3.25,2.25" keys={13} from={`C${octave}`} profile="rubber" disabled={!power} indicator="bar" shortcuts={shortcuts} aria-label="IN-5 keys"
          held={lit} onNoteChange={(_, isDown, midi) => onNote(midi, isDown)} />
      </Case>
    </SynthKit>
  )
  return scene === null ? face : <Stage scene={scene} sun={sun}>{face}</Stage>
}

/** The layout as written in code. */
export const RUBBER_SYNTH_CODE = `const synth = useSynth({ wave, voices: chord && !arp ? 4 : 1, cutoff, resonance: res, envelope: env, decay: 35, glide, bend: 50 + stick.x * 50, mod: Math.abs(stick.y) * 100 })
const drums = useDrums({ level: 60 })
useSteps({ playing: power && (beat || arpRunning), tempo: bpm, onStep: (i, time, len) => { playBeat(i, time); playArp(time, len) } })

<Stage scene="paper">
  <SynthKit finish="matte" color="signal" style={{ "--sk-radius": "12px" }}>
    <Case aria-label="IN-5 · Rubber synth" finish="matte" color="signal" mat cols={17.5} rows={4.25}>
      <Grille at="1,1" span="2x2" shape="round" pattern="rings" flush />
      <Stick at="1,3.25" span="2x2" flush label="Pitch" value={stick} onValueChange={setStick} disabled={!power} />
      <Grille at="16.5,1" span="2x2" shape="round" pattern="rings" flush />
      <Dial at="16.5,3.25" span="2x2" flush knob="fluted" cap="carbon" labelAt="bottom" label="Cutoff" value={cutoff} onValueChange={setCutoff} disabled={!power} />

      <Pocket at="3.25,1.125" span="3x0.75">
        {["Tri", "Sqr", "Saw"].map((w) => <Key key={w} span="1x0.75" profile="rubber" color="carbon" tone="active" legend={w} aria-label={\`Wave \${w}\`} lit={wave === w} onClick={() => setWave(w)} disabled={!power} />)}
      </Pocket>
      <Dial at="6.25,1" flush knob="fluted" labelAt="bottom" label="Res" value={res} onValueChange={setRes} disabled={!power} />
      <Dial at="7.25,1" flush knob="fluted" labelAt="bottom" label="Env" value={env} onValueChange={setEnv} disabled={!power} />
      <Dial at="8.25,1" flush knob="fluted" labelAt="bottom" label="Glide" value={glide} onValueChange={setGlide} disabled={!power} />
      <Dial at="9.25,1" flush knob="fluted" labelAt="bottom" label="Tempo" value={tempo} onValueChange={setTempo} disabled={!power} />
      <Dial at="10.25,1" flush knob="fluted" labelAt="bottom" label="Octave" min={2} max={5} step={1} value={octave} onValueChange={setOctave} disabled={!power} />
      <Pocket at="11.25,1.125" span="4x0.75">
        <Toggle span="1x0.75" profile="rubber" color="carbon" tone="active" legend="Chord" pressed={chord} onPressedChange={setChord} disabled={!power} />
        <Toggle span="1x0.75" profile="rubber" color="carbon" tone="active" legend="Hold" pressed={hold} onPressedChange={setHold} disabled={!power} />
        <Toggle span="1x0.75" profile="rubber" color="carbon" tone="active" legend="Arp" pressed={arp} onPressedChange={setArp} disabled={!power} />
        <Toggle span="1x0.75" profile="rubber" color="carbon" tone="active" legend="Beat" pressed={beat} onPressedChange={setBeat} disabled={!power} />
      </Pocket>
      <Switch at="15.25,1" flush cap="cream" label="Power" labelAt="bottom" checked={power} onCheckedChange={setPower} />

      <Keybed at="3.25,2.25" keys={13} from={\`C\${octave}\`} profile="rubber" indicator="bar" shortcuts held={sounding} disabled={!power}
        onNoteChange={(note, down, midi) => play(midi, down)} />
    </Case>
  </SynthKit>
</Stage>`
