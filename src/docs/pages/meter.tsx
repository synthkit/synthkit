import * as React from "react"
import { SynthKit, type Tone } from "@/lib/synthkit"
import { Case } from "@/components/synthkit/case"
import { Meter } from "@/components/synthkit/meter"
import USAGE from "@docs/usage/meter.tsx?raw"
import { ComponentPage } from "@docs/part-page"
import { Toggle } from "@/components/synthkit/key"
import { Glyph } from "@/lib/glyphs"
import { useGroove } from "@/components/synthkit/kits/groove"

/* The lead demo plays: the key runs the docs' loop, and the meters show how far through it is: the four bars, the bar
   it is in and the beat. */
function Progress() {
  const [playing, setPlaying] = React.useState(false)
  const { step } = useGroove({ playing })
  const at = Math.max(0, step)
  return (
    <>
      <Toggle legend={<Glyph name="play" />} aria-label="Play" tone="ok" pressed={playing} onPressedChange={setPlaying} />
      <Meter label="Loop" value={playing ? Math.round(((at + 1) / 64) * 100) : 0} />
      <Meter label="Bar" value={playing ? Math.round((((at % 16) + 1) / 16) * 100) : 0} tone="ok" />
      <Meter label="Beat" value={playing ? (((at % 4) + 1) / 4) * 100 : 0} tone="attention" />
    </>
  )
}

export const MeterPage = () => ComponentPage({
  use: [
    "Use it for the progress of a task, such as an export or an upload.",
    "For a level that someone sets, use a Fader.",
  ],
  anatomy: [
    ["Label", "Printed above the screen."],
    ["Screen", "A small, dark dot-matrix screen."],
    ["Bar", "Columns of lit pixels, filling from the left."],
    ["Readout", "The percentage, printed on the right."],
  ],
  spans: ["2x1", "2x1 or wider, 1 cell tall. Outside a Case it sits in the page flow and takes no `span`."],
  title: "Meter", lede: "A Meter is a bar of lit pixels on a small screen. It shows progress, with the percentage beside it.",
  builtOn: "role=progressbar", install: "meter",
  usage: { file: "export-progress.tsx", code: USAGE },
  main: { minH: 300, node: <Progress />, code: `const [playing, setPlaying] = React.useState(false)
const { step } = useGroove({ playing })
const at = Math.max(0, step)

<Toggle legend={<Glyph name="play" />} aria-label="Play" tone="ok" pressed={playing} onPressedChange={setPlaying} />
<Meter label="Loop" value={playing ? Math.round(((at + 1) / 64) * 100) : 0} />
<Meter label="Bar" value={playing ? Math.round((((at % 16) + 1) / 16) * 100) : 0} tone="ok" />
<Meter label="Beat" value={playing ? (((at % 4) + 1) / 4) * 100 : 0} tone="attention" />`, compact: true, wrap: (x) => <div className="flex w-[320px] flex-col gap-3">{x}</div> },
  play: "Press the play key to run a loop. The meters fill as it plays: Loop over its four bars, Bar over each bar and Beat over each beat. The loop is `groove.ts`, shown with the [IN-1 Recorder](in-1#change-it).",
  examples: [
    { title: "Value", text: "Use `value` for progress from `min` to `max`, 0 to 100 by default.", node: <><Meter label="Quarter" value={25} />
<Meter label="Bytes" min={0} max={2048} value={1536} /></>, compact: true, wrap: (x) => <div className="flex w-[320px] flex-col gap-3">{x}</div> },
    { title: "Tone", text: "Use `tone` for the colour of the lit pixels.", node: <><Meter label="Active" value={60} />
<Meter label="OK" value={60} tone="ok" />
<Meter label="Alert" value={60} tone="alert" /></>, compact: true, wrap: (x) => <div className="flex w-[320px] flex-col gap-3">{x}</div> },
    { title: "Indeterminate", text: "Use `indeterminate` for a task of unknown length. A short block of pixels steps back and forth. It holds still when the system asks for reduced motion.", node: <><Meter label="Syncing" indeterminate /></>, compact: true, wrap: (x) => <div className="flex w-[320px] flex-col gap-3">{x}</div> },
    { title: "On a case", text: "In a Case it sits on its own raised panel. Its default span is 2x1.", node: <><Case cols={4} rows={1} aria-label="Buffer">
  <Meter at="1,1" span="4x1" label="Buffer" value={72} />
</Case></> },
  ],
  part: "Meter",
  behaviour: "It has no moving part and makes no sound.",
  a11y: [
    "Read as a progress bar, named by its label, with its value.",
    "An indeterminate meter has no value.",
    "It never takes focus.",
  ],
  related: ["fader", "lamp", "display"],
})
