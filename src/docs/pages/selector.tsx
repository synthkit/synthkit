import * as React from "react"
import { Dial } from "@/components/synthkit/dial"
import { Selector } from "@/components/synthkit/selector"
import { Case } from "@/components/synthkit/case"
import USAGE from "@docs/usage/selector.tsx?raw"
import { ComponentPage } from "@docs/part-page"

export const SelectorPage = () => ComponentPage({
  use: [
    "Use it for a mode where one choice is always set, such as eco, comfort or sport.",
    "A [rotary switch](glossary#rotary-switch) is a knob with a few fixed positions and firm clicks.",
    "For a value in a range, use a Dial.",
  ],
  anatomy: [
    ["Body", "The square base the knob sits on. A flush selector has none."],
    ["Knob", "The part you turn, a fin by default."],
    ["Positions", "The names printed round the knob. The chosen one lights."],
    ["Label", "Printed in the corner, or centred under or over the knob."],
  ],
  spans: ["3x3", "2x2, 3x3 or 4x4, always square. 3x3 leaves room for the printed positions."],
  title: "Selector", lede: "A Selector is a rotary switch. Its knob turns between two to six named positions, and one is always set.",
  install: "selector",
  usage: { file: "wave.tsx", code: USAGE },
  main: { minH: 240, node: <><Selector label="Wave" options={["Sine", "Tri", "Sqr", "Saw"]} defaultValue="Saw" /></> },
  examples: [
    { title: "Knob", text: "Use `knob` for the knob's style: `fin` (the default here), `knurl`, `cylinder`, `fluted`, `skirt` or `disc`.", node: <><Selector knob="fin" label="Fin" options={["A", "B", "C"]} defaultValue="B" />
<Selector knob="cylinder" label="Cylinder" options={["A", "B", "C"]} defaultValue="B" />
<Selector knob="skirt" label="Skirt" options={["A", "B", "C"]} defaultValue="B" /></> },
    { title: "Label", text: "Use `labelAt` for where the label prints. The default is the bottom corner. `bottom` centres it under the knob, and `top` centres it over the knob and moves the knob and its positions down. On a flush selector the label is printed on the case, so a long name runs past the part rather than being cut; it warns if it meets another part or the case's edge.", node: <><Selector label="Corner" options={["A", "B", "C"]} defaultValue="B" />
<Selector labelAt="bottom" label="Bottom" options={["A", "B", "C"]} defaultValue="B" />
<Selector labelAt="top" label="Top" options={["A", "B", "C"]} defaultValue="B" /></> },
    { title: "Size", text: "Use `span` for 2x2, 3x3 or 4x4. It is always square, and the default 3x3 leaves room for the printed positions.", node: <><Selector span="2x2" label="2x2" options={["A", "B", "C"]} defaultValue="A" />
<Selector span="3x3" label="3x3" options={["A", "B", "C"]} defaultValue="A" /></> },
    { title: "Positions", text: "Use `options` for two to six positions, printed round the knob.", node: <><Selector label="Two" options={["Off", "On"]} defaultValue="On" />
<Selector label="Six" options={["1", "2", "3", "4", "5", "6"]} defaultValue="3" /></> },
    { title: "Tone", text: "Give a position its own `tone`, and it lights in that colour when chosen.", node: <><Selector label="Mode" options={[{ value: "Play", tone: "ok" }, { value: "Dub", tone: "attention" }, { value: "Rec", tone: "alert" }]} defaultValue="Rec" /></> },
    { title: "Flush", text: "Use `flush` to drop the body, so the knob and its positions sit straight on the case.", node: <><Case cols={3} rows={3} bed="none" aria-label="Flush selector">
  <Selector at="1,1" flush label="Wave" options={["Sine", "Square", "Saw"]} defaultValue="Square" />
</Case></> },
    { title: "Disabled", text: "Use `disabled` to lock it. The knob won't turn.", node: <><Selector label="Mode" options={["A", "B", "C"]} defaultValue="B" />
<Selector label="Mode" options={["A", "B", "C"]} defaultValue="B" disabled /></> },
  ],
  part: "Selector",
  keys: [
    ["← · → · ↑ · ↓", "The previous or next position. It stops at the first and last, as a rotary switch does."],
    ["Home · End", "The first or last position."],
    ["Tab", "Moves into and out of the group."],
  ],
  behaviour: [
    "It turns between 2 and 6 positions, 46° apart. It never presses.",
    "Its [detents](glossary#detent), the clicks it snaps to, pull 93% of the way to the nearest position.",
    "Its knob moves on a quicker spring than other parts (stiffness 16000, damping 200).",
    "It clunks at each position.",
  ],
  a11y: [
    "Read as a group of radio buttons, one for each position.",
    "Press a position's name to choose it, or drag the knob round.",
  ],
  related: ["dial", "segmented", "slide-switch"],
})

/* A waveform drawn in whole screen pixels: columns of lit dots on the lattice, with a playhead in state colour. */
