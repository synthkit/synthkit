import * as React from "react"
import { Stick } from "@/components/synthkit/stick"
import { Case, Pocket } from "@/components/synthkit/case"
import USAGE from "@docs/usage/stick.tsx?raw"
import { ComponentPage } from "@docs/part-page"
import { Toggle } from "@/components/synthkit/key"
import { useSynth } from "@/lib/sounds"

/* The lead demo plays: Hold latches a chord on a synth voice from lib/sounds. The large stick moves its filter, cutoff
   across and resonance up and down, and the small one bends its pitch. Both spring back. */
function Sweep() {
  const [xy, setXy] = React.useState({ x: 0, y: 0 })
  const [bend, setBend] = React.useState(0)
  const synth = useSynth({ cutoff: 55 + xy.x * 40, resonance: 40 + Math.abs(xy.y) * 55, bend: 50 + bend * 50 })
  return (
    <Case cols={3.25} rows={2} aria-label="Thumbsticks">
      <Pocket at="1,1" span="2x2"><Stick span="2x2" label="Filter" onValueChange={setXy} /></Pocket>
      <Pocket at="3.25,1" span="1x2">
        <Toggle legend="hold" tone="ok" onPressedChange={(on) => [45, 57, 64].forEach((midi) => (on ? synth.noteOn(midi) : synth.noteOff(midi)))} />
        <Stick label="Bend" onValueChange={(v) => setBend(v.x)} />
      </Pocket>
    </Case>
  )
}

export const StickPage = () => ComponentPage({
  use: [
    "Use it for two values at once from one thumb, such as pitch and modulation, or an X/Y position.",
    "It always springs back to the centre when you let go.",
    "For one value, use a Wheel or a Fader.",
  ],
  anatomy: [
    ["Body", "The base the well is cut into."],
    ["Well", "The round, dark opening the cap's pole stands in, its [well](glossary#well). A ring of it shows round the cap at rest."],
    ["Cap", "A wide cap on a pole, with a knurled lip round a smooth dish. Pushed, it rides out over the edge of the well. Its side shows toward the centre, so the cap reads as tilting."],
    ["Label", "Printed on the body, under the well. With a label, the well and cap scale to 84% at 1x1 and 92% at 2x2, as a Dial's knob does."],
  ],
  spans: ["1x1", "1x1 or larger, always square."],
  title: "Stick", lede: "A Stick is a thumbstick. Push its cap any way and it tilts that way, and let go and it springs back to the centre.",
  install: "stick",
  usage: { file: "xy.tsx", code: USAGE },
  main: { minH: 240, node: <Sweep />, code: `const [xy, setXy] = React.useState({ x: 0, y: 0 })
const [bend, setBend] = React.useState(0)
const synth = useSynth({ cutoff: 55 + xy.x * 40, resonance: 40 + Math.abs(xy.y) * 55, bend: 50 + bend * 50 })
const hold = (on) => [45, 57, 64].forEach((midi) => (on ? synth.noteOn(midi) : synth.noteOff(midi)))

<Case cols={3.25} rows={2} aria-label="Thumbsticks">
  <Pocket at="1,1" span="2x2"><Stick span="2x2" label="Filter" onValueChange={setXy} /></Pocket>
  <Pocket at="3.25,1" span="1x2">
    <Toggle legend="hold" tone="ok" onPressedChange={hold} />
    <Stick label="Bend" onValueChange={(v) => setBend(v.x)} />
  </Pocket>
</Case>` },
  play: "Press Hold to latch a chord. Push the large stick across to open and close its filter, and up or down to sharpen it. Push the small stick to bend the pitch. Both spring back when you let go.",
  examples: [
    { title: "Size", text: "Use `span` for its size. It is always square.", node: <><Stick span="1x1" label="1x1" />
<Stick span="2x2" label="2x2" /></> },
    { title: "Value", text: "It springs back to the centre when you let go. Read where it is with `onValueChange`. x runs from -1 (left) to 1 (right), and y from -1 (down) to 1 (up). Set `value` to show it pushed.", node: <><Stick label="Centre" value={{ x: 0, y: 0 }} />
<Stick label="Up" value={{ x: 0, y: 1 }} />
<Stick label="Right" value={{ x: 0.7, y: 0 }} /></> },
    { title: "Cap", text: "Use `cap` for the cap's colour, from the palette. It is dark graphite by default, like rubber.", node: <><Stick label="XY" />
<Stick label="XY" cap="chalk" />
<Stick label="XY" cap="signal" /></> },
    { title: "Flush", text: "Use `flush` to drop the body, so the well is cut straight into the case. It takes the surface under it.", node: <><Case cols={2} rows={1} bed="none" aria-label="Flush sticks">
  <Stick at="1,1" flush label="L" />
  <Stick at="2,1" flush label="R" />
</Case></> },
    { title: "Disabled", text: "Use `disabled` to lock it. It stays at the centre.", node: <><Stick label="XY" />
<Stick label="XY" disabled /></> },
  ],
  part: "Stick",
  keys: [
    ["↑ · ↓ · ← · →", "Pushes it all the way that way while held. Two together push it diagonally, and it springs back when you let go."],
  ],
  behaviour: [
    "It pushes any way from the centre. Let go and it springs back on the shared spring (stiffness 11000, damping 200).",
    "It ticks once as it settles in the centre.",
  ],
  a11y: [
    "Read as a thumbstick, named by its label.",
    "Its value says how far it is pushed and which way, such as \"right 70, up 20\", or \"centre\".",
  ],
  related: ["wheel", "fader", "ribbon"],
})
