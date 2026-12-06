import * as React from "react"
import { Encoder } from "@/components/synthkit/encoder"
import { Case } from "@/components/synthkit/case"
import USAGE from "@docs/usage/encoder.tsx?raw"
import { ComponentPage } from "@docs/part-page"
import { audioContext } from "@/lib/synthkit"
import { useSynth } from "@/lib/sounds"

/* The lead demo plays: each click of the Encoder plucks the next note of a scale on a synth voice from lib/sounds.
   The scale has ten notes and the value wraps, so the knob climbs through them again and again without an end. */
const SCALE = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79]
const NOTE = ["A3", "C4", "D4", "E4", "G4", "A4", "C5", "D5", "E5", "G5"]
function Notes() {
  const [n, setN] = React.useState(0)
  const synth = useSynth({ wave: "triangle", release: 30 })
  const pluck = (v: number) => {
    setN(v)
    const now = audioContext()?.currentTime ?? 0
    synth.noteOn(SCALE[v], 1, now); synth.noteOff(SCALE[v], now + 0.15)
  }
  return (
    <div className="flex flex-col items-center gap-3">
      <Encoder label="Note" min={0} max={10} value={n} onValueChange={pluck} ticks />
      <span className="font-mono text-[12px] text-[var(--ink2)]">note = {NOTE[n]}</span>
    </div>
  )
}

export const EncoderPage = () => ComponentPage({
  use: [
    "Use it for a value with no ends, such as a direction, a hue or a place in a loop.",
    "It also suits stepping through a long list, or nudging a number with no limit.",
    "For a value between two limits, use a Dial.",
  ],
  anatomy: [
    ["Body", "The square base the knob sits on. A flush encoder has none."],
    ["Knob", "The part you turn, all the way round. `knob` sets its style and `cap` its colour."],
    ["Index", "The mark on the knob that shows where it points. `pointer` sets it to a line, dot or bar."],
    ["Ring", "A full ring of printed marks, shown with `ticks`. The mark the knob points at lights as you turn."],
    ["Label", "The name, printed in the bottom corner, or centred under or over the knob."],
    ["Value", "The value and its unit, shown in the top corner while you turn."],
  ],
  spans: ["1x1", "1x1, 2x2 or 4x4, or larger for a jog wheel. An encoder is always square."],
  title: "Encoder", lede: "An Encoder is a knob that turns without end. It clicks 24 times a turn, and each click moves its value one step.",
  install: "encoder",
  usage: { file: "bearing.tsx", code: USAGE },
  main: { minH: 260, node: <Notes />, code: `const SCALE = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79]
const [n, setN] = React.useState(0)
const synth = useSynth({ wave: "triangle", release: 30 })
const pluck = (v) => {
  setN(v)
  const now = audioContext().currentTime
  synth.noteOn(SCALE[v], 1, now)
  synth.noteOff(SCALE[v], now + 0.15)
}

<Encoder label="Note" min={0} max={10} value={n} onValueChange={pluck} ticks />` },
  play: "Turn the knob. Each click plucks the next note of a ten-note scale, and past the top it starts again from the bottom, so it never reaches an end.",
  examples: [
    { title: "Knob", text: "Use `knob` for the knob's style: `knurl` (the default), `fin`, `cylinder`, `fluted`, `skirt` or `disc`. A skirt is a cap on a wide flange, and a disc is wide, thin and flat.", node: <><Encoder knob="knurl" label="Knurl" />
<Encoder knob="fin" label="Fin" />
<Encoder knob="cylinder" label="Cylinder" />
<Encoder knob="fluted" label="Fluted" />
<Encoder knob="skirt" label="Skirt" />
<Encoder knob="disc" label="Disc" /></> },
    { title: "Knob", text: "Use `knobSize` for how much of the body the knob fills: `small`, `medium` (the default) or `large`. A large knob covers the ring, so it takes no `ticks`.", node: <><Encoder knobSize="small" label="Small" />
<Encoder label="Medium" />
<Encoder knobSize="large" knob="cylinder" label="Large" /></> },
    { title: "Pointer", text: "Use `pointer` for the mark that shows where it points: `line`, `dot`, `bar` or `none`. Knurl and cylinder knobs default to a line, and fluted, skirt and disc to a dot. A fin is its own pointer. Use `pointerColor` to colour the mark, like an insert in the knob.", node: <><Encoder knob="cylinder" pointer="line" label="Line" />
<Encoder knob="cylinder" pointer="dot" label="Dot" />
<Encoder knob="cylinder" pointer="bar" label="Bar" />
<Encoder knob="cylinder" pointer="none" label="None" />
<Encoder pointerColor="signal" label="Insert" /></> },
    { title: "Label", text: "Use `label` to print a name, which a screen reader also hears as the encoder's name; without one, name it with `aria-label`, as on the last. The knob shrinks to make room, to 84% at 1x1 and 92% at 2x2. Use `labelAt` for where it prints: the bottom corner (the default), `bottom` centred under the knob, or `top` over it, which moves the knob down. On a flush encoder the label is printed on the case, so a long name runs past the cell rather than being cut; it warns if it meets another part or the case's edge.", node: <><Encoder label="Corner" />
<Encoder labelAt="bottom" label="Bottom" />
<Encoder labelAt="top" label="Top" />
<Encoder aria-label="Gain" /></> },
    { title: "Ring", text: "Use `ticks` to print a ring of marks all the way round the knob. The mark it points at lights as you turn.", node: <><Encoder label="Plain" />
<Encoder label="Ring" ticks /></> },
    { title: "Size", text: "Use `span` for a bigger encoder: 1x1, 2x2 or 4x4. An encoder is always square, so `span=\"2\"` is enough.", node: <><Encoder label="1x1" />
<Encoder span="2x2" label="2x2" /></> },
    { title: "Range", text: "Use `min` and `max` to make the value wrap, so past the top it comes round to the bottom; with 24 steps in the range, one turn covers it all and the knob points at its value. Leave them out, and it counts for as long as you turn. Use `step` for how much one click is worth.", node: <><Encoder label="Bearing" min={0} max={360} step={15} defaultValue={90} unit="°" ticks />
<Encoder label="Hour" min={0} max={24} step={1} defaultValue={6} ticks />
<Encoder label="Scroll" />
<Encoder label="Tempo" defaultValue={120} step={0.5} /></> },
    { title: "Cap", text: "Use `cap` for the knob's colour, from the palette.", node: <><Encoder label="Default" />
<Encoder cap="ochre" label="Ochre" />
<Encoder material="night" label="Night" /></> },
    { title: "Flush", text: "Use `flush` to drop the body, so the knob and its print sit straight on the case, in the surface under it. A large flush Encoder with `knob=\"disc\"` and `knobSize=\"large\"` is a platter you turn to scrub: it fills its cells, turns without end, and its pointer stays finger-sized.", node: <><Case cols={5.25} rows={4} bed="none" aria-label="Flush encoders">
  <Encoder at="1,1" flush label="Pan" ticks />
  <Encoder at="1,2" flush knob="cylinder" label="Seek" />
  <Encoder at="2.25,1" span="4x4" flush knob="disc" knobSize="large" pointer="dot" cap="silver" aria-label="Jog" />
</Case></> },
    { title: "Disabled", text: "Use `disabled` to lock it. The knob won't turn.", node: <><Encoder label="Seek" />
<Encoder label="Seek" disabled /></> },
  ],
  part: "Encoder",
  keys: [
    ["↑ · →", "One click up."],
    ["↓ · ←", "One click down."],
    ["Page Up · Page Down", "Three clicks."],
    ["Home · End", "The bottom or top of the range, when it has one."],
  ],
  behaviour: [
    "It turns without end, with 24 clicks a turn, 15° apart. Each click is worth one `step`. It never presses.",
    "While you drag it, it pulls 70% of the way to the nearest click.",
    "With `min` and `max`, the value wraps round and never equals `max`.",
    "It ticks at each click. With focus, one notch of a scroll wheel is one click.",
  ],
  a11y: [
    "Read as a spin button, named by its label, with its value and unit.",
    "With a range, it also reads out the limits.",
    "The scroll wheel turns it only while it has focus. Without focus, scrolling passes to the page.",
  ],
  related: ["dial", "selector", "roller"],
})
