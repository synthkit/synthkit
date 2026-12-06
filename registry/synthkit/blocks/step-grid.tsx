import * as React from "react"
import { Toggle } from "@/components/synthkit/key"
import { Lamp } from "@/components/synthkit/lamp"
import { Case, Pocket } from "@/components/synthkit/case"
import { Print } from "@/components/synthkit/print"
import { useDrums, useSteps, type Drum } from "@/lib/sounds"

/* Four drums, one row of sixteen rubber step keys each, one key for each sixteenth of a bar. Every drum's steps show
   at once, so there is nothing to switch. A step that is on lights the window along the top of its key; the row of amber lamps over the grid is
   the playhead, lit over the step that is playing. Play is a hard key, so it reads apart from the rubber steps. The beats are printed over the lamps, and every other beat's keys are
   a shade darker. It plays through lib/sounds. */
const TRACKS: { value: Drum; label: string; name: string }[] = [
  { value: "kick", label: "BD", name: "Kick" },
  { value: "snare", label: "SD", name: "Snare" },
  { value: "hat", label: "HH", name: "Hat" },
  { value: "clap", label: "CP", name: "Clap" },
]
const START: Partial<Record<Drum, number[]>> = {
  kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0],
  snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
  hat: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
  clap: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
}
const TEMPO = 112
/* the sixteen steps, and the four beats of the bar */
const STEPS = Array.from({ length: 16 }, (_, i) => i)
const BEATS = [0, 1, 2, 3]

export function StepGrid() {
  const drums = useDrums()
  const [playing, setPlaying] = React.useState(false)
  const [steps, setSteps] = React.useState(() => Object.fromEntries(TRACKS.map((t) => [t.value, START[t.value]!.map(Boolean)])) as Record<string, boolean[]>)
  /* the step clock plays each step's drums a little ahead, on the audio clock, so it keeps time; now is the step
     sounding, which lights its lamp */
  const now = useSteps({
    playing, tempo: TEMPO,
    onStep: (i, time) => { for (const { value } of TRACKS) if (steps[value][i]) drums.play(value, value === "hat" ? 0.5 : 0.9, time) },
  })
  const set = (drum: Drum, i: number, on: boolean) => setSteps((s) => ({ ...s, [drum]: s[drum].map((x, j) => (j === i ? on : x)) }))
  return (
    <Case cols={17.25} rows={5} aria-label="Step grid">
      <Pocket at="1,1" span="1x1">
        <Toggle tone="ok" legend="play" aria-label="Play" pressed={playing} onPressedChange={setPlaying} />
      </Pocket>
      {BEATS.map((g) => <Print key={g} at={`${2.25 + g * 4},1.5`} span="4x0.25" text={`Beat ${g + 1}`} line="top" ticks />)}
      {STEPS.map((i) => <Lamp key={i} at={`${2.5 + i},1.75`} span="0.5x0.25" tone="attention" on={now === i} />)}
      {TRACKS.map((t, r) => <Print key={t.value} at={`1,${2 + r}`} span="1x1" text={t.name} align="end" />)}
      <Pocket at="2.25,2" span="16x4">
        {TRACKS.flatMap((t) => STEPS.map((i) => (
          <Toggle key={`${t.value}${i}`} profile="rubber" indicator="window" aria-label={`${t.name} step ${i + 1}`}
            color={(i >> 2) % 2 ? "steel" : undefined} pressed={steps[t.value][i]} onPressedChange={(v) => set(t.value, i, v)} />
        )))}
      </Pocket>
    </Case>
  )
}
