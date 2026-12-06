/* ---------------- IN-2 Groovebox ----------------
   Our own drum machine on a dark Night case. Four drums, sixteen steps each, all in view: a pad at the head of each
   row plays its drum by hand, and the rubber steps beside it say when the drum plays. Along the top, Play, a VFD that
   shows the tempo, then Tempo (Signal cap, the one accent), Tune, Decay and Swing, one over each step of beat 2, a
   speaker, and a large skirted Master over the last step.
   The amber lamps over the steps are the playhead. The top row sits a quarter cell above the grid; the beat rulers,
   a quarter cell tall, and the lamps sit straight on the steps they label.
   It plays through lib/sounds: the step clock runs the pattern a little ahead on the audio clock, so it keeps time,
   and Swing holds back every second sixteenth. */
import * as React from "react"
import { Glyph } from "@/lib/glyphs"
import { Toggle } from "@/components/synthkit/key"
import { Pad } from "@/components/synthkit/pad"
import { Dial } from "@/components/synthkit/dial"
import { Encoder } from "@/components/synthkit/encoder"
import { Display } from "@/components/synthkit/display"
import { Grille } from "@/components/synthkit/grille"
import { Lamp } from "@/components/synthkit/lamp"
import { Print } from "@/components/synthkit/print"
import { Case, Pocket } from "@/components/synthkit/case"
import { Stage, type Scene } from "@/components/synthkit/stage"
import { SynthKit, type Finish, type Color, type Material } from "@/lib/synthkit"
import { useDrums, useSteps, type Drum } from "@/lib/sounds"

const TRACKS: { drum: Drum; name: string; key: string }[] = [
  { drum: "kick", name: "Kick", key: "z" },
  { drum: "snare", name: "Snare", key: "x" },
  { drum: "hat", name: "Hat", key: "c" },
  { drum: "clap", name: "Clap", key: "v" },
]
/** The pattern it starts with: one bar of sixteenths per drum. */
const START: Record<string, number[]> = {
  kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
  snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
  hat: [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0],
  clap: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
}
const STEPS = Array.from({ length: 16 }, (_, i) => i)
const BEATS = [0, 1, 2, 3]

/** `scene` sets the Stage, or `scene={null}` for none. `material`, or `finish` and `color`, set the case and every part
    on it in place of Night. `shortcuts` plays the pads from Z to V and starts and stops with the space bar. */
export function Groovebox({ scene = "concrete", sun, material, finish, color, shortcuts = true }: { scene?: Scene | null; sun?: number; material?: Material; finish?: Finish; color?: Color; shortcuts?: boolean }) {
  const [playing, setPlaying] = React.useState(false)
  const [tempo, setTempo] = React.useState(112)
  const [tune, setTune] = React.useState(50)
  const [decay, setDecay] = React.useState(45)
  const [swing, setSwing] = React.useState(20)
  const [level, setLevel] = React.useState(75)
  const [steps, setSteps] = React.useState(() => Object.fromEntries(TRACKS.map((t) => [t.drum, START[t.drum].map(Boolean)])) as Record<string, boolean[]>)
  const [peek, setPeek] = React.useState<{ label: string; value: string } | null>(null)
  React.useEffect(() => { if (!peek) return; const t = setTimeout(() => setPeek(null), 1200); return () => clearTimeout(t) }, [peek])
  const turn = (label: string, set: (v: number) => void) => (v: number) => { set(v); setPeek({ label, value: String(v) }) }

  const drums = useDrums({ tune, decay, level })
  /* every second sixteenth is held back by up to a third of a step, for swing */
  const now = useSteps({
    playing, tempo,
    onStep: (i, time, len) => {
      const at = time + (i % 2 ? (swing / 100) * len / 3 : 0)
      for (const { drum } of TRACKS) if (steps[drum][i]) drums.play(drum, drum === "hat" ? (i % 4 ? 0.6 : 0.85) : 0.9, at)
    },
  })
  const set = (drum: Drum, i: number, on: boolean) => setSteps((s) => ({ ...s, [drum]: s[drum].map((x, j) => (j === i ? on : x)) }))
  React.useEffect(() => {
    if (!shortcuts) return
    const down = (e: KeyboardEvent) => { if (e.code === "Space" && !(e.target instanceof HTMLElement && e.target.closest("input, textarea, button, [role=button], [contenteditable]"))) { e.preventDefault(); setPlaying((p) => !p) } }
    window.addEventListener("keydown", down)
    return () => window.removeEventListener("keydown", down)
  }, [shortcuts])

  const surface = material ? { material } : finish || color ? { finish, color } : { material: "night" as const }
  const face = (
    <SynthKit {...surface}>
      <Case aria-label="IN-2 · Groovebox" {...surface} cols={17.25} rows={5.75}>
        <Pocket at="1,1" span="1x1">
          <Toggle tone="ok" legend={<Glyph name="play" />} aria-label="Play" pressed={playing} onPressedChange={setPlaying} />
        </Pocket>
        <Display at="2.25,1" span="3.75x1" flush face="vfd" label={peek ? peek.label : "IN-2 · Tempo"} value={peek ? peek.value : String(tempo)}
          status={[{ label: "Play", tone: "ok", on: playing }]} />
        {/* the four knobs sit over beat 2's steps, one over each */}
        <Encoder at="6.25,1" flush knob="cylinder" cap="signal" labelAt="bottom" label="Tempo" min={60} max={180} value={tempo} onValueChange={turn("Tempo", setTempo)} />
        <Dial at="7.25,1" flush knob="cylinder" labelAt="bottom" label="Tune" value={tune} onValueChange={turn("Tune", setTune)} />
        <Dial at="8.25,1" flush knob="cylinder" labelAt="bottom" label="Decay" value={decay} onValueChange={turn("Decay", setDecay)} />
        <Dial at="9.25,1" flush knob="cylinder" labelAt="bottom" label="Swing" value={swing} onValueChange={turn("Swing", setSwing)} />
        <Grille at="10.5,1" span="6.5x1" flush pattern="louvres" />
        <Dial at="17.25,1" flush knob="skirt" knobSize="large" labelAt="bottom" label="Master" value={level} onValueChange={turn("Master", setLevel)} />

        {BEATS.map((g) => <Print key={g} at={`${2.25 + g * 4},2.25`} span="4x0.25" text={`Beat ${g + 1}`} line="top" ticks />)}
        {STEPS.map((i) => <Lamp key={i} at={`${2.5 + i},2.5`} span="0.5x0.25" tone="attention" on={now === i} />)}

        <Pocket at="1,2.75" span="1x4">
          {TRACKS.map((t) => <Pad key={t.drum} legend={t.name} shortcut={shortcuts ? t.key : undefined} onPressedChange={(down, v) => down && drums.play(t.drum, Math.max(0.3, v))} />)}
        </Pocket>
        <Pocket at="2.25,2.75" span="16x4">
          {TRACKS.flatMap((t) => STEPS.map((i) => (
            <Toggle key={`${t.drum}${i}`} profile="rubber" indicator="window" aria-label={`${t.name} step ${i + 1}`}
              color={(i >> 2) % 2 ? "carbon" : undefined} pressed={steps[t.drum][i]} onPressedChange={(v) => set(t.drum, i, v)} />
          )))}
        </Pocket>
      </Case>
    </SynthKit>
  )
  return scene === null ? face : <Stage scene={scene} sun={sun}>{face}</Stage>
}

/** The layout as written in code. */
export const GROOVEBOX_CODE = `const drums = useDrums({ tune, decay, level })
const now = useSteps({ playing, tempo, onStep: (i, time) => playStep(i, time) })

<Stage scene="concrete">
  <SynthKit material="night">
    <Case aria-label="IN-2 · Groovebox" material="night" cols={17.25} rows={5.75}>
      <Pocket at="1,1" span="1x1">
        <Toggle tone="ok" legend={<Glyph name="play" />} aria-label="Play" pressed={playing} onPressedChange={setPlaying} />
      </Pocket>
      <Display at="2.25,1" span="3.75x1" flush face="vfd" label="IN-2 · Tempo" value={String(tempo)}
        status={[{ label: "Play", tone: "ok", on: playing }]} />
      <Encoder at="6.25,1" flush knob="cylinder" cap="signal" labelAt="bottom" label="Tempo" min={60} max={180} value={tempo} onValueChange={setTempo} />
      <Dial at="7.25,1" flush knob="cylinder" labelAt="bottom" label="Tune" value={tune} onValueChange={setTune} />
      {/* Decay at 8.25, Swing at 9.25: one knob over each step of beat 2 */}
      <Grille at="10.5,1" span="6.5x1" flush pattern="louvres" />
      <Dial at="17.25,1" flush knob="skirt" knobSize="large" labelAt="bottom" label="Master" value={level} onValueChange={setLevel} />

      {[0, 1, 2, 3].map((g) => <Print key={g} at={\`\${2.25 + g * 4},2.25\`} span="4x0.25" text={\`Beat \${g + 1}\`} line="top" ticks />)}
      {STEPS.map((i) => <Lamp key={i} at={\`\${2.5 + i},2.5\`} span="0.5x0.25" tone="attention" on={now === i} />)}

      <Pocket at="1,2.75" span="1x4">
        <Pad legend="Kick" shortcut="z" onPressedChange={(down, v) => down && drums.play("kick", v)} />
        {/* Snare, Hat, Clap */}
      </Pocket>
      <Pocket at="2.25,2.75" span="16x4">
        {TRACKS.flatMap((t) => STEPS.map((i) => (
          <Toggle key={t.drum + i} profile="rubber" indicator="window" aria-label={\`\${t.name} step \${i + 1}\`}
            color={(i >> 2) % 2 ? "carbon" : undefined} pressed={steps[t.drum][i]} onPressedChange={(on) => setStep(t.drum, i, on)} />
        )))}
      </Pocket>
    </Case>
  </SynthKit>
</Stage>`
