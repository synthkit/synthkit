/* ---------------- IN-1 Recorder ----------------
   Our own four-track recorder on a pale brushed Fog case. Only the keys sit in the dark bed, in two pockets cut to fit them; the
   screen is cut into the case, and the faders, Tempo and the monitor switch sit flush on it. Three groups, a quarter
   cell apart: the screen and the name; the four track faders over their track keys; Tempo, Mon, Vol and the monitor
   speaker over the transport. The screen is a segment LCD: it shows the running time, and any value you change while you change it,
   with Record, Play and Loop lit round the counter.
   It plays: a four-bar loop is on its four tracks (drums, bass, chords, lead; audio/groove.ts). Play runs it, each
   fader is a track's level, each track key turns its track on or off, Tempo sets its speed, Vol the level of the whole
   mix, and Mon the monitor speaker. With Loop off it plays the four bars once. */
import * as React from "react"
import { Glyph, type GlyphName } from "@/lib/glyphs"
import type { Finish, Color, Material, Tone } from "@/lib/synthkit"
import { Key, Toggle } from "@/components/synthkit/key"
import { Fader } from "@/components/synthkit/fader"
import { Dial } from "@/components/synthkit/dial"
import { Switch } from "@/components/synthkit/switch"
import { Display } from "@/components/synthkit/display"
import { Print } from "@/components/synthkit/print"
import { Grille } from "@/components/synthkit/grille"
import { Case, Pocket } from "@/components/synthkit/case"
import { Stage, type Scene } from "@/components/synthkit/stage"
import { useGroove, TRACKS, TEMPO } from "@docs/audio/groove"

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${(s % 60).toFixed(1).padStart(4, "0")}`
/** A transport legend: the action's glyph alone; the key's aria-label names it. */
const legend = (glyph: GlyphName) => <span className="in1-legend"><Glyph name={glyph} /></span>

/** `scene` sets the Stage, or `scene={null}` for none. `finish` and `color` set the case in place of brushed Fog; its parts
    take theirs from the nearest <SynthKit>, else the case's, so the docs wrap it in Studio. `grid` draws the cells. `shortcuts` gives Record R and Play Space. */
export function Recorder({ scene = "walnut", sun, material, finish, color, grid = false, shortcuts = true }: { scene?: Scene | null; sun?: number; material?: Material; finish?: Finish; color?: Color; grid?: boolean; shortcuts?: boolean }) {
  const [tempo, setTempo] = React.useState(TEMPO)
  const [vol, setVol] = React.useState(80)
  const [mon, setMon] = React.useState(true)
  const [rec, setRec] = React.useState(false)
  const [play, setPlay] = React.useState(false)
  const [loop, setLoop] = React.useState(true)
  const [on, setOn] = React.useState([true, true, true, true])
  const [levels, setLevels] = React.useState([80, 70, 60, 75])
  const [peek, setPeek] = React.useState<{ label: string; value: string } | null>(null)
  React.useEffect(() => { if (!peek) return; const t = setTimeout(() => setPeek(null), 1200); return () => clearTimeout(t) }, [peek])
  const [t, setT] = React.useState(0)
  const t0 = React.useRef(0), acc = React.useRef(0)
  React.useEffect(() => {
    if (!play) return
    let raf = 0
    const run = () => { setT(acc.current + (performance.now() - t0.current) / 1000); raf = requestAnimationFrame(run) }
    raf = requestAnimationFrame(run)
    return () => cancelAnimationFrame(raf)
  }, [play])
  const turn = (label: string, set: (v: number) => void) => (v: number) => { set(v); setPeek({ label, value: String(v) }) }
  const togglePlay = (on: boolean) => { if (on) t0.current = performance.now(); else acc.current += (performance.now() - t0.current) / 1000; setPlay(on) }
  const stop = () => { if (play) togglePlay(false); setRec(false); acc.current = 0; setT(0) }
  /* a track sounds at its fader's level, scaled by Vol (80 leaves it as set), while its key is on and the monitor is */
  const mix = levels.map((l, i) => (mon && on[i] ? Math.min(100, (l * vol) / 80) : 0))
  const { bar, beat } = useGroove({ playing: play, tempo, levels: mix, loop, onEnd: stop })
  const transport: [GlyphName, string, Tone, boolean, (v: boolean) => void, string?][] = [
    ["record", "Record", "alert", rec, setRec, "R"],
    ["play", "Play", "ok", play, togglePlay, "Space"],
    ["loop", "Loop", "attention", loop, setLoop],
  ]

  const surface = material ? { material } : finish || color ? { finish, color } : { finish: "brushed" as const, color: "fog" as const }
  const recorder = (
    <Case aria-label="IN-1 · Recorder" {...surface} cols={8.25} rows={4.5} grid={grid}>
      <Display at="1,1" span="5x1" face="lcd" flush tone={rec && !peek ? "alert" : undefined}
        label={peek ? peek.label : play ? `Bar ${bar || 1}.${beat || 1} · ${tempo} BPM` : `Stopped · ${tempo} BPM`} value={peek ? peek.value : fmt(t)}
        status={[{ label: "Rec", icon: "record", tone: "alert", on: rec }, { label: "Play", icon: "play", tone: "ok", on: play }, { label: "Loop", icon: "loop", tone: "attention", on: loop }]} />
      <Print at="6.25,1" span="3x1" size="name" text="IN-1" subtitle="Recorder" />

      {levels.map((l, i) => (
        <Fader key={i} at={`${1 + i},2.25`} span="1x2" flush label={`T${i + 1}`} value={l}
          onValueChange={turn(TRACKS[i], (v) => setLevels((ls) => ls.map((x, j) => (j === i ? v : x))))} />
      ))}
      <Dial at="5.25,2.25" span="2x2" flush knob="cylinder" cap="ochre" label="Tempo" min={60} max={200} value={tempo} onValueChange={turn("Tempo · BPM", setTempo)} />
      <Switch at="7.25,2.25" flush label="Mon" checked={mon} onCheckedChange={(v) => { setMon(v); setPeek({ label: "Monitor", value: v ? "On" : "Off" }) }} />
      <Dial at="8.25,2.25" flush knob="cylinder" label="Vol" value={vol} onValueChange={turn("Volume", setVol)} />
      <Grille at="7.25,3.25" span="2x1" flush pattern="holes" />

      <Pocket at="1,4.5" span="4x1">
        {TRACKS.map((name, i) => <Toggle key={name} legend={String(i + 1)} tone="mode" aria-label={`Track ${i + 1}, ${name}`} pressed={on[i]}
          onPressedChange={(v) => { setOn((o) => o.map((x, j) => (j === i ? v : x))); setPeek({ label: name, value: v ? "On" : "Off" }) }} />)}
      </Pocket>
      <Pocket at="5.25,4.5" span="4x1">
        {transport.slice(0, 2).map(([g, name, tone, on, set, key]) => <Toggle key={name} legend={legend(g)} tone={tone} shortcut={shortcuts ? key : undefined} aria-label={name} pressed={on} onPressedChange={set} />)}
        <Key legend={legend("stop")} aria-label="Stop" onClick={stop} />
        {transport.slice(2).map(([g, name, tone, on, set]) => <Toggle key={name} legend={legend(g)} tone={tone} aria-label={name} pressed={on} onPressedChange={set} />)}
      </Pocket>
    </Case>
  )
  return scene === null ? recorder : <Stage scene={scene} sun={sun}>{recorder}</Stage>
}

/** The case as written in code, on its own. */
const RECORDER_LOOP_CODE = `const mix = levels.map((level, i) => (mon && on[i] ? Math.min(100, (level * vol) / 80) : 0))
const { bar, beat } = useGroove({ playing: play, tempo, levels: mix, loop, onEnd: stop })`
const RECORDER_FACE_CODE = `<SynthKit material="studio">
  <Case aria-label="IN-1 · Recorder" finish="brushed" color="fog" cols={8.25} rows={4.5}>
    <Display at="1,1" span="5x1" face="lcd" flush label={\`Bar \${bar}.\${beat} · \${tempo} BPM\`} value={time}
      status={[{ label: "Rec", icon: "record", tone: "alert", on: rec }, { label: "Play", icon: "play", tone: "ok", on: play }, { label: "Loop", icon: "loop", tone: "attention", on: loop }]} />
    <Print at="6.25,1" span="3x1" size="name" text="IN-1" subtitle="Recorder" />

    {levels.map((level, i) => (
      <Fader key={i} at={\`\${1 + i},2.25\`} span="1x2" flush label={\`T\${i + 1}\`} value={level} onValueChange={(v) => setLevel(i, v)} />
    ))}
    <Dial at="5.25,2.25" span="2x2" flush knob="cylinder" cap="ochre" label="Tempo" min={60} max={200} value={tempo} onValueChange={setTempo} />
    <Switch at="7.25,2.25" flush label="Mon" checked={mon} onCheckedChange={setMon} />
    <Dial at="8.25,2.25" flush knob="cylinder" label="Vol" value={vol} onValueChange={setVol} />
    <Grille at="7.25,3.25" span="2x1" flush pattern="holes" />

    <Pocket at="1,4.5" span="4x1">
      {[1, 2, 3, 4].map((n) => <Toggle key={n} legend={String(n)} tone="mode" aria-label={\`Track \${n}\`} pressed={on[n - 1]} onPressedChange={(v) => setTrack(n, v)} />)}
    </Pocket>
    <Pocket at="5.25,4.5" span="4x1">
      <Toggle legend={<Glyph name="record" />} aria-label="Record" tone="alert" shortcut="R" pressed={rec} onPressedChange={setRec} />
      <Toggle legend={<Glyph name="play" />} aria-label="Play" tone="ok" shortcut="Space" pressed={play} onPressedChange={setPlay} />
      <Key legend={<Glyph name="stop" />} aria-label="Stop" onClick={stop} />
      <Toggle legend={<Glyph name="loop" />} aria-label="Loop" tone="attention" pressed={loop} onPressedChange={setLoop} />
    </Pocket>
  </Case>
</SynthKit>`

export const RECORDER_CASE_CODE = `${RECORDER_LOOP_CODE}\n\n${RECORDER_FACE_CODE}`

/** The layout as written in code, on its walnut Stage. */
export const RECORDER_CODE = `${RECORDER_LOOP_CODE}\n\n<Stage scene="walnut">\n${RECORDER_FACE_CODE.replace(/^/gm, "  ")}\n</Stage>`
