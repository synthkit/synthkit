import * as React from "react"
import { Wheel } from "@/components/synthkit/wheel"
import { Case } from "@/components/synthkit/case"
import USAGE from "@docs/usage/wheel.tsx?raw"
import { ComponentPage } from "@docs/part-page"
import { Toggle } from "@/components/synthkit/key"
import { useSynth } from "@/lib/sounds"

/* The lead demo plays: Hold latches a chord on a synth voice from lib/sounds. Pitch bends it and springs back, and Mod
   adds vibrato and stays where it is left. */
function Bend() {
  const [bend, setBend] = React.useState(50)
  const [mod, setMod] = React.useState(0)
  const synth = useSynth({ bend, mod, cutoff: 58 })
  return (
    <Case cols={3} rows={2} aria-label="Wheels">
      <Toggle at="1,1" span="1x2" legend="hold" tone="ok" onPressedChange={(on) => [45, 57, 64].forEach((midi) => (on ? synth.noteOn(midi) : synth.noteOff(midi)))} />
      <Wheel at="2,1" label="Pitch" spring value={bend} onValueChange={setBend} />
      <Wheel at="3,1" label="Mod" value={mod} onValueChange={setMod} />
    </Case>
  )
}

export const WheelPage = () => ComponentPage({
  use: [
    "Use a sprung wheel for pitch bend. It springs back to its centre when you let go.",
    "Use a wheel without `spring` for modulation, or any amount you ride by hand.",
    "For a value set with a knob, use a Dial. For a short list on a wheel, use a Roller.",
  ],
  anatomy: [
    ["Body", "The base the slot is cut into."],
    ["Slot", "The opening the wheel stands in."],
    ["Rim", "The edge of the wheel, the only part that shows from above. It is ribbed, and the sun shades it as a cylinder."],
    ["Mark", "A line across the rim. It moves along the slot as the wheel turns, to show where it is."],
    ["Centre", "On a sprung wheel, a mark printed on each side of the slot."],
    ["Label", "Printed on the body."],
  ],
  spans: ["1x2 · 2x1", "Vertical 1x2 or longer. Horizontal 2x1 or longer."],
  title: "Wheel", lede: "A Wheel is a wheel standing in a slot, which you turn through a range. Sprung, it is a pitch wheel. Unsprung, it is a mod wheel and stays where you leave it.",
  install: "wheel",
  usage: { file: "mod-wheel.tsx", code: USAGE },
  main: { minH: 240, node: <Bend />, code: `const [bend, setBend] = React.useState(50)
const [mod, setMod] = React.useState(0)
const synth = useSynth({ bend, mod, cutoff: 58 })
const hold = (on) => [45, 57, 64].forEach((midi) => (on ? synth.noteOn(midi) : synth.noteOff(midi)))

<Case cols={3} rows={2} aria-label="Wheels">
  <Toggle at="1,1" span="1x2" legend="hold" tone="ok" onPressedChange={hold} />
  <Wheel at="2,1" label="Pitch" spring value={bend} onValueChange={setBend} />
  <Wheel at="3,1" label="Mod" value={mod} onValueChange={setMod} />
</Case>` },
  play: "Press Hold to latch a chord. Turn Pitch to bend it up or down, and let go to hear it spring back in tune. Turn Mod to add vibrato, which stays where you leave it.",
  examples: [
    { title: "Range", text: "Use `min` and `max` for the range, 0 to 100 by default. Across the whole range, the wheel turns 34° either way from its centre.", node: <><Wheel label="Bend" spring min={-8192} max={8191} />
<Wheel label="Mod" min={0} max={127} defaultValue={64} /></> },
    { title: "Cap", text: "Use `cap` for the wheel's colour, from the palette. It is Carbon by default, like rubber.", node: <><Wheel label="Pitch" spring />
<Wheel label="Pitch" spring cap="chalk" />
<Wheel label="Pitch" spring cap="signal" /></> },
    { title: "Orientation", text: "Use orientation=\"horizontal\" to lay it across. Its default span becomes 2x1.", node: <><Wheel orientation="horizontal" label="Pitch" spring />
<Wheel orientation="horizontal" label="Mod" defaultValue={70} /></> },
    { title: "Spring", text: "Use `spring` for a pitch wheel. Let go and it springs back to the centre of its range, which is printed beside the slot. A sprung wheel starts at the centre. Without `spring`, it stays where you leave it and starts at `min`.", node: <><Wheel label="Pitch" spring />
<Wheel label="Mod" /></> },
    { title: "Flush", text: "Use `flush` to drop the body, so the slot is cut straight into the case. It takes the surface under it.", node: <><Case cols={2} rows={2} bed="none" aria-label="Flush wheels">
  <Wheel at="1,1" flush label="Pitch" spring />
  <Wheel at="2,1" flush label="Mod" defaultValue={40} />
</Case></> },
    { title: "Disabled", text: "Use `disabled` to lock it.", node: <><Wheel label="Mod" defaultValue={50} disabled /></> },
  ],
  part: "Wheel",
  keys: [
    ["↑ · ↓ · ← · →", "5% of the range. A sprung wheel springs back when you let go of the key."],
    ["Page Up · Page Down", "20% of the range."],
    ["Home · End", "To the minimum or maximum."],
    ["Scroll", "5% of the range per notch, once it has focus. Without focus, scrolling passes to the page."],
  ],
  behaviour: [
    "It turns smoothly through its range.",
    "With `spring`, it returns to the centre on the shared spring (stiffness 11000, damping 200). It ticks once as it settles.",
    "With focus, one notch of a scroll wheel is 5% of the range.",
  ],
  a11y: [
    "Read as a slider, named by its label, with its value.",
    "A sprung wheel's value returns to the centre when you let go.",
    "The scroll wheel turns it only while it has focus. Without focus, scrolling passes to the page.",
  ],
  related: ["dial", "roller", "ribbon", "stick"],
})
