import * as React from "react"
import { Case } from "@/components/synthkit/case"
import { Dial } from "@/components/synthkit/dial"
import { SlideRule } from "@/components/synthkit/slide-rule"
import USAGE from "@docs/usage/slide-rule.tsx?raw"
import { ComponentPage } from "@docs/part-page"
import { audioContext } from "@/lib/synthkit"
import { useSynth } from "@/lib/sounds"

/** An oscillator's pitch over five octaves: the same point read in hertz, as a note and as an organ footage. */
const BANDS = [
  { label: "Hz", marks: [55, 110, 220, 440, 880, 1760] },
  { label: "Note", marks: ["A1", "A2", "A3", "A4", "A5", "A6"] },
  { label: "Range", marks: ["32'", "16'", "8'", "4'", "2'", "1'"] },
]
const hz = (v: number) => Math.round(55 * 2 ** (v / 20))

/** A Dial beside the scale, moving its pointer. */
function Tuner() {
  const [v, setV] = React.useState(42)
  /* each move of the dial plucks the pitch the pointer shows: 20 steps to an octave, from A1 */
  const synth = useSynth({ wave: "triangle", release: 30 })
  const tune = (next: number) => {
    setV(next)
    const midi = 33 + next * 0.6, now = audioContext()?.currentTime ?? 0
    synth.noteOn(midi, 1, now); synth.noteOff(midi, now + 0.15)
  }
  return (
    <Case cols={7} rows={2} bed="none" aria-label="Oscillator">
      <SlideRule at="1,1" span="6x2" bands={BANDS} value={v} valueText={`${hz(v)} Hz`} />
      <Dial at="7,1.5" flush knob="disc" label="Pitch" value={v} onValueChange={tune} />
    </Case>
  )
}

export const SlideRulePage = () => ComponentPage({
  use: [
    "Use it to read an oscillator's pitch off a printed scale, in hertz, as a note and as a footage.",
    "A [slide-rule dial](glossary#slide-rule-dial) is a long tuning window, as on a radio, with a scale for each band.",
    "It suits any value read against a scale and set by a Dial or Roller beside it.",
    "For a value in numbers, use a Display.",
  ],
  anatomy: [
    ["Body", "The base the window is set into, in the part's material."],
    ["Glass", "The window, dark or light, with a faint sheen toward the sun."],
    ["Bands", "One printed scale to a row. Each has its name, marks spaced evenly from low to high, and fine ticks between."],
    ["Pointer", "A fine line across the bands at the value. It moves on the shared spring."],
  ],
  spans: ["4x1", "2x1 or larger. Give it a row for each one or two bands, so 6x2 holds three bands."],
  title: "SlideRule", lede: "A SlideRule is a slide-rule dial. A pointer moves across a window of printed scales to show the value.",
  install: "slide-rule",
  usage: { file: "tuning.tsx", code: USAGE },
  main: { minH: 240, node: <Tuner />, code: `const [v, setV] = React.useState(42)
const synth = useSynth({ wave: "triangle", release: 30 })
const tune = (next) => {
  setV(next)
  const midi = 33 + next * 0.6, now = audioContext().currentTime
  synth.noteOn(midi, 1, now)
  synth.noteOff(midi, now + 0.15)
}

<Case cols={7} rows={2} bed="none">
  <SlideRule at="1,1" span="6x2" bands={BANDS} value={v} valueText={\`\${hz(v)} Hz\`} />
  <Dial at="7,1.5" flush knob="disc" label="Pitch" value={v} onValueChange={tune} />
</Case>` },
  play: "Turn Pitch. The pointer moves across the scales, and each step plucks the pitch it points at.",
  examples: [
    { title: "Bands", text: "Use `bands` for the scales, from top to bottom. Each has a name and marks, printed evenly from low to high with four fine ticks between each pair. `value`, from `min` to `max` (0 to 100 by default), sets where the pointer stands.", node: <><SlideRule span="4x1" bands={[{ label: "FM", marks: [88, 98, 108] }]} value={50} />
<SlideRule span="4x1" bands={BANDS.slice(0, 2)} value={20} /></> },
    { title: "Glass", text: "Use `glass` for the window: `dark`, printed in white (the default), or `light`, printed in black.", node: <><SlideRule span="4x1" bands={BANDS.slice(0, 2)} value={60} />
<SlideRule span="4x1" bands={BANDS.slice(0, 2)} value={60} glass="light" /></> },
    { title: "Pointer", text: "Use `pointerColor` for the pointer's colour, from the palette. It is Signal by default.", node: <><SlideRule span="4x1" bands={BANDS.slice(0, 1)} value={70} pointerColor="sky" /></> },
  ],
  part: "SlideRule",
  behaviour: "Its pointer glides to each new value on the shared spring. You can't move it by hand, and it makes no sound.",
  a11y: [
    "Read as a meter, named by `aria-label` (Tuning by default), with its value.",
    "Give `valueText` for what the value means, such as \"440 Hz\".",
    "It never takes focus. Tune it with the control beside it.",
  ],
  related: ["dial", "roller", "display"],
})
