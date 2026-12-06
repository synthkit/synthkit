/* ---------------- IN-4 Synth ----------------
   Our own small synth on a pale Studio case. Only the keys sit in the dark bed, in pockets cut to fit them; the
   speaker and screen are cut into the case, and the knobs and fader sit flush on it. Three groups, a quarter cell
   apart: speaker, screen with its transport keys, and Cutoff; Level, Res, Glide and the octave keys; the keybed.
   It plays: the keybed drives a synth voice from lib/sounds, with Cutoff on its filter cutoff, Res on its resonance,
   Level on its volume and Glide on the slide between notes. The screen shows the note you hold. Play it with the mouse or the
   keys A to K.
   The four numbered keys run a phrase through the same voice: 1 plays it, 2 stops it, 3 records the notes you play
   into it as it runs, and 4 turns its loop off and on. Each step is given its start time a little ahead on the audio
   clock, so the phrase keeps time, and the key it plays lights. */
import * as React from "react"
import { Glyph, type GlyphName } from "@/lib/glyphs"
import { Key } from "@/components/synthkit/key"
import { Dial } from "@/components/synthkit/dial"
import { Fader } from "@/components/synthkit/fader"
import { Display } from "@/components/synthkit/display"
import { Case, Pocket } from "@/components/synthkit/case"
import { Stage, type Scene } from "@/components/synthkit/stage"
import { Grille } from "@/components/synthkit/grille"
import { Keybed } from "@/components/synthkit/keybed"
import { useSynth } from "@/lib/sounds"
import { audioContext, type Finish, type Color, type Material } from "@/lib/synthkit"

const OCTAVES = [1, 2, 3, 4, 5]
const TRANSPORT: [string, string, GlyphName][] = [["1", "Play", "play"], ["2", "Stop", "stop"], ["3", "Record", "record"], ["4", "Loop", "loop"]]
/** The phrase key 1 plays: sixteen sixteenth notes at 110 BPM, each a note in semitones above the keybed's first C, or
    null for a rest. */
const PHRASE: (number | null)[] = [0, null, 7, null, 12, 7, null, 10, 0, null, 7, null, 3, 7, 10, null]
const STEP = 60 / 110 / 4
const NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"]
const nameOf = (midi: number) => `${NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`
/** A transport legend: the key's number, with its action drawn small under it. */
const legend = (n: string, glyph: GlyphName) => <span className="in4-legend"><span>{n}</span><Glyph name={glyph} /></span>

/** `scene` sets the Stage, or `scene={null}` for none. `material`, or `finish` and `color`, set the case in place of Studio; its
    parts take theirs from the nearest <SynthKit>. `shortcuts` plays the keys from A to K. */
export function Synth({ scene = "paper", sun, material, finish, color, shortcuts = true }: { scene?: Scene | null; sun?: number; material?: Material; finish?: Finish; color?: Color; shortcuts?: boolean }) {
  const [cutoff, setCutoff] = React.useState(55)
  const [level, setLevel] = React.useState(70)
  const [res, setRes] = React.useState(40)
  const [glide, setGlide] = React.useState(30)
  const [octave, setOctave] = React.useState(3)
  const [held, setHeld] = React.useState<string[]>([])
  const [peek, setPeek] = React.useState<{ label: string; value: string } | null>(null)
  React.useEffect(() => { if (!peek) return; const t = setTimeout(() => setPeek(null), 1200); return () => clearTimeout(t) }, [peek])
  const turn = (label: string, set: (v: number) => void) => (v: number) => { set(v); setPeek({ label, value: String(v) }) }
  const shift = (d: number) => { const o = Math.min(5, Math.max(1, octave + d)); synth.allOff(); setHeld([]); setOctave(o); setPeek({ label: "Octave", value: String(o) }) }
  const note = held[held.length - 1]
  const synth = useSynth({ cutoff, resonance: res, level, glide })

  /* the phrase: what the numbered keys run */
  const [playing, setPlaying] = React.useState(false)
  const [rec, setRec] = React.useState(false)
  const [loop, setLoop] = React.useState(true)
  const [lit, setLit] = React.useState<number | null>(null)
  const phrase = React.useRef([...PHRASE]), at = React.useRef(0)
  const live = React.useRef({ loop, base: 0 }); live.current = { loop, base: 12 * (octave + 1) }
  React.useEffect(() => {
    if (!playing) return
    const ac = audioContext(); if (!ac) return
    if (ac.state === "suspended") ac.resume()
    let i = 0, t = ac.currentTime + 0.05, timer = 0
    const shows: ReturnType<typeof setTimeout>[] = []
    const tick = () => {
      while (t < ac.currentTime + 0.1) {
        if (i === phrase.current.length) {
          if (live.current.loop) i = 0
          else { clearInterval(timer); shows.push(setTimeout(() => { setPlaying(false); setRec(false) }, (t - ac.currentTime) * 1000)); return }
        }
        const n = phrase.current[i], midi = n == null ? null : live.current.base + n, step = i
        if (midi != null) { synth.noteOn(midi, 1, t); synth.noteOff(midi, t + STEP * 0.8) }
        shows.push(setTimeout(() => { at.current = step; setLit(midi) }, (t - ac.currentTime) * 1000))
        t += STEP; i++
      }
    }
    tick(); timer = window.setInterval(tick, 25)
    return () => { clearInterval(timer); shows.forEach(clearTimeout); synth.allOff(); setLit(null) }
  }, [playing])
  const say = (label: string, on: boolean) => setPeek({ label, value: on ? "On" : "Off" })
  const press = [
    () => setPlaying(true),
    () => { setPlaying(false); setRec(false) },
    () => { say("Record", !rec); setRec(!rec); if (!rec) setPlaying(true) },
    () => { say("Loop", !loop); setLoop(!loop) },
  ]

  const surface = material ? { material } : finish || color ? { finish, color } : { material: "studio" as const }
  const face = (
      <Case aria-label="IN-4 · Synth" {...surface} cols={8} rows={6.75}>
        <Grille at="1,1" span="2x2.25" flush pattern="holes" />
        <Display at="3,1" span="4x1" flush label={peek ? peek.label : `IN-4 · Oct ${octave}`} value={peek ? peek.value : note ?? (lit != null ? nameOf(lit) : "—")}
          status={[{ label: "Rec", tone: "alert", on: rec }, { label: "Play", tone: "ok", on: playing || held.length > 0 }, { label: "Loop", tone: "attention", on: loop }]} />
        <Pocket at="3,2.25" span="4x1">
          {TRANSPORT.map(([n, name, glyph], i) => <Key key={n} legend={legend(n, glyph)} aria-label={name} onClick={press[i]} />)}
        </Pocket>
        <Dial at="7,1" span="2x2" flush knob="cylinder" cap="ochre" label="Cutoff" value={cutoff} onValueChange={turn("Cutoff", setCutoff)} />

        <Dial at="1,3.5" flush knob="cylinder" cap="pewter" label="Level" value={level} onValueChange={turn("Level", setLevel)} />
        <Dial at="2,3.5" flush knob="cylinder" label="Res" value={res} onValueChange={turn("Res", setRes)} />
        <Fader at="3,3.5" span="4x1" orientation="horizontal" flush label="Glide" value={glide} onValueChange={turn("Glide", setGlide)} />
        <Pocket at="7,3.5" span="2x1">
          <Key legend="−" aria-label="Octave down" onClick={() => shift(-1)} disabled={octave === OCTAVES[0]} />
          <Key legend="+" aria-label="Octave up" onClick={() => shift(1)} disabled={octave === OCTAVES[OCTAVES.length - 1]} />
        </Pocket>

        <Keybed key={octave} at="1,4.75" keys={8} from={`C${octave}`} profile="pill" shortcuts={shortcuts} aria-label="IN-4 keys" held={lit != null ? [lit] : undefined}
          onNoteChange={(n, down, midi) => {
            if (down) synth.noteOn(midi); else synth.noteOff(midi)
            if (down && rec && playing) phrase.current[at.current] = midi - live.current.base
            setHeld((h) => (down ? [...h.filter((x) => x !== n), n] : h.filter((x) => x !== n)))
          }} />
      </Case>
  )
  return scene === null ? face : <Stage scene={scene} sun={sun}>{face}</Stage>
}

/** The layout as written in code. */
export const SYNTH_CODE = `const synth = useSynth({ cutoff, resonance: res, level, glide })

<Stage scene="paper">
  <Case aria-label="IN-4 · Synth" material="studio" cols={8} rows={6.75}>
    <Grille at="1,1" span="2x2.25" flush pattern="holes" />
    <Display at="3,1" span="4x1" flush label="IN-4 · Oct 3" value={note}
      status={[{ label: "Rec", tone: "alert", on: rec }, { label: "Play", tone: "ok", on: playing }, { label: "Loop", tone: "attention", on: loop }]} />
    <Pocket at="3,2.25" span="4x1">
      <Key legend={<>1<Glyph name="play" /></>} aria-label="Play" onClick={play} />  {/* 2 Stop, 3 Record, 4 Loop */}
    </Pocket>
    <Dial at="7,1" span="2x2" flush knob="cylinder" cap="ochre" label="Cutoff" value={cutoff} onValueChange={setCutoff} />

    <Dial at="1,3.5" flush knob="cylinder" cap="pewter" label="Level" value={level} onValueChange={setLevel} />
    <Dial at="2,3.5" flush knob="cylinder" label="Res" value={res} onValueChange={setRes} />
    <Fader at="3,3.5" span="4x1" orientation="horizontal" flush label="Glide" value={glide} onValueChange={setGlide} />
    <Pocket at="7,3.5" span="2x1">
      <Key legend="−" aria-label="Octave down" onClick={octaveDown} />
      <Key legend="+" aria-label="Octave up" onClick={octaveUp} />
    </Pocket>

    <Keybed at="1,4.75" keys={8} from="C3" profile="pill" shortcuts held={playingNote}
      onNoteChange={(note, down, midi) => (down ? synth.noteOn(midi) : synth.noteOff(midi))} />
  </Case>
</Stage>`
