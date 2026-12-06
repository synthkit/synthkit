import * as React from "react"
import { SynthKit } from "@/lib/synthkit"
import { Case } from "@/components/synthkit/case"
import { Roller } from "@/components/synthkit/roller"
import USAGE from "@docs/usage/roller.tsx?raw"
import { ComponentPage } from "@docs/part-page"
import { Toggle } from "@/components/synthkit/key"
import { useSynth, type Wave } from "@/lib/sounds"

/* The lead demo plays: Hold latches a chord on a synth voice from lib/sounds. One Roller picks its wave and the other
   the octave it sounds in. */
const WAVE: Record<string, Wave> = { Sine: "sine", Triangle: "triangle", Square: "square", Saw: "saw" }
const OCTAVE: Record<string, number> = { Low: -12, Middle: 0, High: 12 }
function Voice() {
  const [held, setHeld] = React.useState(false)
  const [wave, setWave] = React.useState("Saw")
  const [octave, setOctave] = React.useState("Middle")
  const synth = useSynth({ wave: WAVE[wave], cutoff: 62 })
  React.useEffect(() => {
    if (!held) return
    const notes = [45, 57, 64].map((midi) => midi + OCTAVE[octave])
    notes.forEach((midi) => synth.noteOn(midi))
    return () => notes.forEach((midi) => synth.noteOff(midi))
  }, [held, octave])
  return (
    <>
      <Toggle legend="hold" tone="ok" pressed={held} onPressedChange={setHeld} />
      <Roller label="Wave" options={["Sine", "Triangle", "Square", "Saw"]} value={wave} onValueChange={setWave} />
      <Roller label="Octave" options={["Low", "Middle", "High"]} value={octave} onValueChange={setOctave} />
    </>
  )
}

export const RollerPage = () => ComponentPage({
  use: [
    "Use it to choose one option from a short list, such as a file format or a sample rate.",
    "A [thumbwheel](glossary#thumbwheel) is a small wheel you turn by its edge.",
    "For two to six options you can see at once, use Segmented.",
    "For a long list, use a Select from shadcn.",
  ],
  anatomy: [
    ["Label", "Printed above the window."],
    ["Window", "Shows the options on a printed drum, with the chosen one in the middle."],
    ["Wheel", "The knurled thumbwheel you turn."],
    ["Panel", "The raised body behind it, in a Case. A flush Roller has none."],
  ],
  spans: ["2x1", "2x1 or wider, 1 or 2 cells tall. Outside a Case it sits in the page flow and takes no `span`."],
  title: "Roller", lede: "A Roller is a thumbwheel for choosing one option from a list. Turn the wheel and the options roll past a window, one click at a time.",
  builtOn: "role=slider", install: "roller",
  usage: { file: "format.tsx", code: USAGE },
  main: { minH: 240, node: <Voice />, code: `const WAVE = { Sine: "sine", Triangle: "triangle", Square: "square", Saw: "saw" }
const OCTAVE = { Low: -12, Middle: 0, High: 12 }
const [held, setHeld] = React.useState(false)
const [wave, setWave] = React.useState("Saw")
const [octave, setOctave] = React.useState("Middle")
const synth = useSynth({ wave: WAVE[wave], cutoff: 62 })
React.useEffect(() => {
  if (!held) return
  const notes = [45, 57, 64].map((midi) => midi + OCTAVE[octave])
  notes.forEach((midi) => synth.noteOn(midi))
  return () => notes.forEach((midi) => synth.noteOff(midi))
}, [held, octave])

<Toggle legend="hold" tone="ok" pressed={held} onPressedChange={setHeld} />
<Roller label="Wave" options={["Sine", "Triangle", "Square", "Saw"]} value={wave} onValueChange={setWave} />
<Roller label="Octave" options={["Low", "Middle", "High"]} value={octave} onValueChange={setOctave} />`, compact: true, wrap: (x) => <div className="flex w-[420px] items-end gap-3">{x}</div> },
  play: "Press Hold to latch a chord. Turn the Wave wheel to change the wave it is made of, and the Octave wheel to move it down or up an octave.",
  examples: [
    { title: "On a case", text: "In a Case it sits on its own raised panel, so its label stays off the dark bed. Its default span is 2x1. Use `flush` to set it straight on the case, with its window cut in and its label printed on the case. Use `drum` to colour the printed drum, such as black on a light case.", node: <><Case cols={4.25} rows={1} bed="none" aria-label="Export settings">
  <Roller at="1,1" span="2x1" label="Format" options={["WAV", "AIFF", "FLAC"]} defaultValue="WAV" />
  <Roller at="3.25,1" span="2x1" flush drum="carbon" label="Rate" options={["44.1 kHz", "48 kHz", "96 kHz"]} defaultValue="48 kHz" />
</Case></> },
    { title: "Disabled", text: "Use `disabled` to lock it. The wheel won't turn.", node: <><Roller label="Format" options={["WAV", "AIFF"]} defaultValue="WAV" disabled /></>, compact: true, wrap: (x) => <div className="w-[200px]">{x}</div> },
  ],
  part: "Roller",
  keys: [
    ["↑ ↓ ← →", "The previous or next option."],
    ["Home · End", "The first or last option."],
    ["Scroll", "One option per notch, once it has focus. Without focus, scrolling passes to the page."],
  ],
  behaviour: [
    "Its wheel turns 36° for each option. It never presses.",
    "While you drag it, its [detents](glossary#detent) pull 82% of the way to the nearest option. Each option it clicks onto is chosen there and then, so `onValueChange` runs as you turn, not only when you let go.",
    "It ticks once for each option. With focus, one notch of a scroll wheel is one option.",
  ],
  a11y: [
    "Read as a slider that names the chosen option, such as \"Format, FLAC\".",
    "The scroll wheel turns it only while it has focus. Without focus, scrolling passes to the page.",
  ],
  related: ["segmented", "selector", "encoder"],
})
