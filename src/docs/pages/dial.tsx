import * as React from "react"
import { type Tone } from "@/lib/synthkit"
import { Dial } from "@/components/synthkit/dial"
import { Case } from "@/components/synthkit/case"
import USAGE from "@docs/usage/dial.tsx?raw"
import { ComponentPage } from "@docs/part-page"
import { Toggle } from "@/components/synthkit/key"
import { Glyph } from "@/lib/glyphs"
import { useGroove } from "@/components/synthkit/kits/groove"

/* The lead demo plays: Play runs the docs' loop with only its drums and bass up, and the dials shape the bass as it
   runs. Cutoff and Res are its filter, Glide the slide between its notes, Tempo the speed of the loop. */
function Sweep() {
  const [playing, setPlaying] = React.useState(false)
  const [cutoff, setCutoff] = React.useState(38)
  const [res, setRes] = React.useState(60)
  const [glide, setGlide] = React.useState(0)
  const [tempo, setTempo] = React.useState(126)
  useGroove({ playing, tempo, levels: [70, 90, 0, 0], bass: { cutoff, resonance: res, glide } })
  return (
    <>
      <Toggle legend={<Glyph name="play" />} aria-label="Play" tone="ok" pressed={playing} onPressedChange={setPlaying} />
      <Dial label="Cutoff" value={cutoff} onValueChange={setCutoff} unit="%" ticks />
      <Dial label="Res" value={res} onValueChange={setRes} cap="chalk" />
      <Dial label="Glide" value={glide} onValueChange={setGlide} />
      <Dial span="2x2" label="Tempo" min={60} max={200} value={tempo} onValueChange={setTempo} cap="carbon" />
    </>
  )
}

export const DialPage = () => ComponentPage({
  use: [
    "Use it for a value between two limits, such as volume, tempo or pan.",
    "Its [end stops](glossary#end-stop) are those limits, and the knob can't turn past them.",
    "For a few named modes, use a Selector.",
    "For a value with no ends, such as a direction, use an Encoder.",
  ],
  anatomy: [
    ["Body", "The square base the knob sits on. A flush dial has none."],
    ["Knob", "The part you turn. `knob` sets its style and `cap` its colour."],
    ["Index", "The mark on the knob that shows where it points. `pointer` sets it to a line, dot or bar."],
    ["Scale", "The printed ring of marks round the knob, shown with `ticks`. It has a mark for each value up to 11 values, or else one at each tenth. The marks light up to the value as you turn."],
    ["Label", "The name, printed in the bottom corner, or centred under or over the knob."],
    ["Value", "The value and its unit, shown in the top corner while you turn. After a key or the scroll wheel, it stays for a second."],
  ],
  spans: ["1x1", "1x1, 2x2 or 4x4. A dial is always square."],
  title: "Dial", lede: "A Dial is a knob that turns through 270° between two end stops. It shows its value only while you turn it.",
  install: "dial",
  usage: { file: "tempo.tsx", code: USAGE },
  main: { minH: 240, node: <Sweep />, code: `const [playing, setPlaying] = React.useState(false)
const [cutoff, setCutoff] = React.useState(38)
const [res, setRes] = React.useState(60)
const [glide, setGlide] = React.useState(0)
const [tempo, setTempo] = React.useState(126)
useGroove({ playing, tempo, levels: [70, 90, 0, 0], bass: { cutoff, resonance: res, glide } })

<Toggle legend={<Glyph name="play" />} aria-label="Play" tone="ok" pressed={playing} onPressedChange={setPlaying} />
<Dial label="Cutoff" value={cutoff} onValueChange={setCutoff} unit="%" ticks />
<Dial label="Res" value={res} onValueChange={setRes} cap="chalk" />
<Dial label="Glide" value={glide} onValueChange={setGlide} />
<Dial span="2x2" label="Tempo" min={60} max={200} value={tempo} onValueChange={setTempo} cap="carbon" />` },
  play: "Press the play key to start a bass line over drums, then turn Cutoff to open and close its filter. Res sharpens the filter, Glide slides one note into the next and Tempo sets the speed. The loop is `groove.ts`, shown with the [IN-1 Recorder](in-1#change-it).",
  examples: [
    { title: "Knob", text: "Use `knob` for the knob's style: `knurl` (the default), `fin`, `cylinder`, `fluted`, `skirt` or `disc`. A skirt is a cap on a wide flange, and a disc is wide, thin and flat.", node: <><Dial knob="knurl" label="Knurl" />
<Dial knob="fin" label="Fin" />
<Dial knob="cylinder" label="Cylinder" />
<Dial knob="fluted" label="Fluted" />
<Dial knob="skirt" label="Skirt" />
<Dial knob="disc" label="Disc" /></> },
    { title: "Knob", text: "Use `knobSize` for how much of the body the knob fills: `small`, `medium` (the default) or `large`. A large knob covers the scale, so it takes no `ticks`.", node: <><Dial knobSize="small" label="Small" />
<Dial label="Medium" />
<Dial knobSize="large" knob="cylinder" label="Large" /></> },
    { title: "Pointer", text: "Use `pointer` for the mark that shows where it points: `line`, `dot`, `bar` or `none`. Knurl and cylinder knobs default to a line, and fluted, skirt and disc to a dot. A fin is its own pointer. Use `pointerColor` to colour the mark, like an insert in the knob.", node: <><Dial knob="cylinder" pointer="line" label="Line" />
<Dial knob="cylinder" pointer="dot" label="Dot" />
<Dial knob="cylinder" pointer="bar" label="Bar" />
<Dial knob="cylinder" pointer="none" label="None" />
<Dial pointerColor="signal" label="Insert" /></> },
    { title: "Label", text: "Use `label` to print a name, which a screen reader also hears as the dial's name; without one, name it with `aria-label`, as on the last. The knob shrinks to make room, to 84% at 1x1 and 92% at 2x2. Use `labelAt` for where it prints: the bottom corner (the default), `bottom` centred under the knob, or `top` over it, which moves the knob down. On a flush dial the label is printed on the case, so a long name runs past the cell rather than being cut; it warns if it meets another part or the case's edge.", node: <><Dial label="Corner" />
<Dial labelAt="bottom" label="Bottom" />
<Dial labelAt="top" label="Top" />
<Dial aria-label="Gain" /></> },
    { title: "Scale", text: "Use `ticks` to print the [scale](glossary#scale), the ring of marks round the knob. It has a mark for each value up to 11 values, or else one at each tenth. The marks light up to the value while you turn.", node: <><Dial label="Plain" defaultValue={60} />
<Dial label="Ticks" ticks defaultValue={60} />
<Dial label="Steps" ticks min={1} max={8} defaultValue={4} /></> },
    { title: "Size", text: "Use `span` for a bigger dial: 1x1, 2x2 or 4x4. A dial is always square, so `span=\"2\"` is enough.", node: <><Dial label="1x1" />
<Dial span="2x2" label="2x2" /></> },
    { title: "Range", text: "Use `min`, `max` and `step` for the range and the size of one [detent](glossary#detent), a click the knob snaps to. Use `unit` for what prints after the value. Turn one to see its value.", node: <><Dial label="Pan" min={-50} max={50} defaultValue={0} />
<Dial label="Gain" min={-12} max={12} step={0.5} unit="dB" defaultValue={0} />
<Dial label="Steps" min={1} max={8} defaultValue={4} /></> },
    { title: "Cap", text: "Use `cap` for the knob's colour, from the palette. Without it, the knob is Carbon on a light body and bare metal on a dark one.", node: <><Dial label="Default" />
<Dial material="night" label="Default" />
<Dial cap="cobalt" label="Cobalt" />
<Dial cap="brick" color="brick" label="Brick" /></> },
    { title: "Flush", text: "Use `flush` to drop the body, so the knob and its print sit straight on the case. It takes the surface under it.", node: <><Case cols={3} rows={1} bed="none" aria-label="Flush dials">
  <Dial at="1,1" flush label="Gain" ticks />
  <Dial at="2,1" flush knob="cylinder" label="Tone" ticks />
  <Dial at="3,1" flush knob="fluted" label="Level" ticks />
</Case></> },
    { title: "Disabled", text: "Use `disabled` to lock it. It won't turn, and its print fades.", node: <><Dial label="Gain" />
<Dial label="Gain" disabled /></> },
  ],
  part: "Dial",
  keys: [["↑ · →", "One detent up."], ["↓ · ←", "One detent down."], ["Page Up · Page Down", "10% of the range."], ["Home · End", "To the minimum or maximum."]],
  behaviour: [
    "It turns through 270° between two end stops. It never presses.",
    "Its detents pull the knob 70% of the way to the nearest value as you turn.",
    "It ticks about every 15° of turn, and at both end stops.",
    "With focus, one notch of a scroll wheel is one tick. On a trackpad, 50px of scroll is one tick.",
  ],
  a11y: [
    "Read as a slider, named by its label, with its value and unit.",
    "Drag round the knob to turn it, or drag up and down on its centre for finer steps.",
    "The scroll wheel turns it only while it has focus. Without focus, scrolling passes to the page.",
  ],
  related: ["selector", "encoder", "fader", "keyboard"],
})
