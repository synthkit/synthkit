import * as React from "react"
import { Fader } from "@/components/synthkit/fader"
import { Case } from "@/components/synthkit/case"
import USAGE from "@docs/usage/fader.tsx?raw"
import { ComponentPage } from "@docs/part-page"
import { Toggle } from "@/components/synthkit/key"
import { Glyph } from "@/lib/glyphs"
import { useGroove } from "@/components/synthkit/kits/groove"

/* The lead demo plays: the long key runs the docs' loop, and each fader is the level of one of its four tracks. */
const NAMES = ["Drums", "Bass", "Keys", "Lead"]
function Mixer() {
  const [playing, setPlaying] = React.useState(false)
  const [levels, setLevels] = React.useState([80, 70, 60, 75])
  useGroove({ playing, levels })
  return (
    <Case cols={4} rows={4} aria-label="Mixer">
      {NAMES.map((name, i) => (
        <Fader key={name} at={`${i + 1},1`} label={name} value={levels[i]}
          onValueChange={(v) => setLevels((l) => l.map((x, j) => (j === i ? v : x)))} />
      ))}
      <Toggle at="1,4" span="4x1" legend={<Glyph name="play" />} aria-label="Play" tone="ok" pressed={playing} onPressedChange={setPlaying} />
    </Case>
  )
}

export const FaderPage = () => ComponentPage({
  use: [
    "Use it for a level on an instrument, such as a channel or a send.",
    "On its side, it sets a range in a settings row.",
    "For a value you set by turning, use a Dial.",
  ],
  anatomy: [
    ["Body", "The long base the slot is cut into."],
    ["Slot", "The groove the cap runs along."],
    ["Cap", "The part you hold. Its line lights while you hold it."],
    ["Scale", "The printed marks beside the slot. There is one at each stop, or one at each tenth past 20 stops. With `scale=\"center\"`, it is one centre line."],
    ["Label", "The name, printed on the body. The value shows while you hold the cap, and for a second after a key."],
  ],
  spans: ["1x3 · 3x1", "Vertical 1x2, 1x3 or 1x4. Horizontal 2x1, 3x1 or 4x1. Longer spans give a longer throw."],
  title: "Fader", lede: "A Fader is a cap that slides along a slot to set a level. The cap stops at each step, and its line lights while you hold it.",
  install: "fader",
  usage: { file: "level.tsx", code: USAGE },
  main: { minH: 380, node: <Mixer />, code: `const [playing, setPlaying] = React.useState(false)
const [levels, setLevels] = React.useState([80, 70, 60, 75])
const setLevel = (i, v) => setLevels((l) => l.map((x, j) => (j === i ? v : x)))
useGroove({ playing, levels })

<Case cols={4} rows={4} aria-label="Mixer">
  <Fader at="1,1" label="Drums" value={levels[0]} onValueChange={(v) => setLevel(0, v)} />
  <Fader at="2,1" label="Bass" value={levels[1]} onValueChange={(v) => setLevel(1, v)} />
  <Fader at="3,1" label="Keys" value={levels[2]} onValueChange={(v) => setLevel(2, v)} />
  <Fader at="4,1" label="Lead" value={levels[3]} onValueChange={(v) => setLevel(3, v)} />
  <Toggle at="1,4" span="4x1" legend={<Glyph name="play" />} aria-label="Play" tone="ok" pressed={playing} onPressedChange={setPlaying} />
</Case>` },
  play: "Press the long key to play a loop on four tracks. Each fader is one track's level, so pull one down and that part drops out of the mix. The loop is `groove.ts`, shown with the [IN-1 Recorder](in-1#change-it).",
  examples: [
    { title: "Scale", text: "Use `scale=\"center\"` to print one line across the middle. It replaces the [scale](glossary#scale), the mark printed at each stop.", node: <><Fader label="Full" defaultValue={50} />
<Fader scale="center" label="Center" defaultValue={50} /></> },
    { title: "Size", text: "Use `span` for the length: two, three or four cells. The marks run from end to end at any length.", node: <><Fader span="1x2" label="2" />
<Fader span="1x3" label="3" />
<Fader span="1x4" label="4" /></> },
    { title: "Range", text: "Use `min`, `max` and `step` for the range and the size of one stop. Use `unit` for what shows while you hold the cap.", node: <><Fader label="Pan" min={-50} max={50} defaultValue={0} scale="center" />
<Fader label="Send" max={10} unit="dB" defaultValue={6} /></> },
    { title: "Orientation", text: "Use orientation=\"horizontal\" to lay it on its side, as in a settings row. Its default span becomes 3x1.", node: <><Fader label="Vertical" defaultValue={60} />
<Fader orientation="horizontal" label="Horizontal" defaultValue={60} /></> },
    { title: "Spring", text: "Use `spring` for a lever that returns to the centre of its range when you let go. Pair it with `scale=\"center\"`.", node: <><Fader label="Jog" spring scale="center" />
<Fader orientation="horizontal" label="Shuttle" spring scale="center" /></> },
    { title: "Flush", text: "Use `flush` to drop the body, so the slot, cap and scale sit straight on the case. It takes the surface under it.", node: <><Case cols={4} rows={1} bed="none" aria-label="Flush fader">
  <Fader at="1,1" span="4x1" orientation="horizontal" flush label="Glide" defaultValue={30} />
</Case></> },
    { title: "Disabled", text: "Use `disabled` to lock it.", node: <><Fader label="Level" defaultValue={60} />
<Fader label="Level" defaultValue={60} disabled /></> },
  ],
  part: "Fader",
  keys: [["↑ · ↓ · ← · →", "One step."], ["Page Up · Page Down", "10% of the range."], ["Home · End", "To the minimum or maximum."]],
  behaviour: [
    "Its cap slides from the first mark to the last, and stops exactly on each mark between.",
    "One step is a tenth of the range unless you set `step`.",
    "It ratchets as it slides, with at most one click per 4% of travel and per 45 ms.",
    "With `spring`, it returns to the centre on the shared spring (stiffness 11000, damping 200) when you let go.",
  ],
  a11y: [
    "Read as a slider, named by its label, with its value.",
    "Drag the cap, or press the slot to jump the cap there.",
    "A sprung fader calls `onValueCommit` once, with the centre value, after it springs back.",
  ],
  related: ["dial", "ribbon", "meter"],
})
