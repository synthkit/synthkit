import * as React from "react"
import { Case, Pocket } from "@/components/synthkit/case"
import { Key } from "@/components/synthkit/key"
import { Lamp } from "@/components/synthkit/lamp"
import USAGE from "@docs/usage/lamp.tsx?raw"
import { ComponentPage } from "@docs/part-page"
import { Toggle } from "@/components/synthkit/key"
import { Glyph } from "@/lib/glyphs"
import { useGroove } from "@/components/synthkit/kits/groove"

/* The lead demo plays: the key runs the docs' loop and the lamps follow it. Play lights while it runs, Beat flashes on
   each beat, the long ladder steps through the bar and the tall one climbs with the four bars. */
function Running() {
  const [playing, setPlaying] = React.useState(false)
  const { step, bar } = useGroove({ playing })
  return (
    <Case cols={5} rows={2} bed="none" aria-label="Lamps">
      <Lamp at="1.25,1.25" span="1x0.25" label="Power" on />
      <Lamp at="1.25,1.5" span="1x0.25" label="Play" tone="ok" on={playing} />
      <Lamp at="1.25,1.75" span="1x0.25" label="Beat" tone="alert" on={step >= 0 && step % 4 === 0} />
      <Toggle at="1.25,2" flush legend={<Glyph name="play" />} aria-label="Play" pressed={playing} onPressedChange={setPlaying} />
      <Lamp at="2.5,1.25" span="2.5x0.5" count={16} level={step < 0 ? 0 : (step % 16) + 1} orientation="horizontal" />
      <Lamp at="5.25,1" span="0.5x2" count={8} level={bar * 2} peak={2} />
    </Case>
  )
}

export const LampPage = () => ComponentPage({
  use: [
    "Use it to show a state on the case, such as power, recording or sync.",
    "Use a ladder of lamps for a level or a run of steps.",
    "For the light on a key, use the key's own [indicator](glossary#indicator). For progress in a settings card, use a Meter.",
  ],
  anatomy: [
    ["Lens", "A small round light, a tenth of a cell across at any span. Lit, it is solid colour with a darker ring and a small highlight, and a soft spill of its colour on the case round it. Unlit, it is a dark shade of its tone."],
    ["Label", "The lamp's name, printed beside it in the ink of the surface under it. Single lamps only."],
    ["Ladder", "With `count`, a row or column of lenses spread evenly along the span. They light from the bottom, or from the left."],
  ],
  spans: ["0.25x0.25", "A quarter cell or more. A lamp with a label needs room for it, such as 1x0.25. A ladder spreads its lenses along its span."],
  title: "Lamp", lede: "A Lamp is a light on the case, with its name printed beside it. A ladder of lamps shows a level.",
  builtOn: "role=img, or role=meter for a ladder", install: "lamp",
  usage: { file: "rec-light.tsx", code: USAGE },
  main: { minH: 260, node: <Running />, code: `const [playing, setPlaying] = React.useState(false)
const { step, bar } = useGroove({ playing })

<Case cols={5} rows={2} bed="none" aria-label="Lamps">
  <Lamp at="1.25,1.25" span="1x0.25" label="Power" on />
  <Lamp at="1.25,1.5" span="1x0.25" label="Play" tone="ok" on={playing} />
  <Lamp at="1.25,1.75" span="1x0.25" label="Beat" tone="alert" on={step >= 0 && step % 4 === 0} />
  <Toggle at="1.25,2" flush legend={<Glyph name="play" />} aria-label="Play" pressed={playing} onPressedChange={setPlaying} />
  <Lamp at="2.5,1.25" span="2.5x0.5" count={16} level={step < 0 ? 0 : (step % 16) + 1} orientation="horizontal" />
  <Lamp at="5.25,1" span="0.5x2" count={8} level={bar * 2} peak={2} />
</Case>` },
  play: "Press the play key to run a loop. Play lights while it runs and Beat flashes on each beat. The long ladder steps through the bar, and the tall one climbs with the four bars.",
  examples: [
    { title: "Shape", text: "Use `shape=\"bar\"` for bar-shaped lenses, as on a level meter.", node: <><Case cols={3} rows={2} bed="none" aria-label="Bar ladders">
  <Lamp at="1,1" span="0.5x2" count={10} level={7} peak={2} shape="bar" />
  <Lamp at="1.75,1.5" span="2x0.5" count={12} level={8} peak={2} shape="bar" orientation="horizontal" />
</Case></> },
    { title: "Ladder", text: "Use `count` for a ladder of lenses, and `level` for how many are lit. They light from the bottom, or from the left with `orientation=\"horizontal\"`. Use `peak` to light that many at the far end in the `alert` tone.", node: <><Case cols={4} rows={2} bed="none" aria-label="Ladders">
  <Lamp at="1,1" span="0.5x2" count={8} level={7} peak={2} />
  <Lamp at="1.5,1" span="0.5x2" count={5} level={3} tone="ok" />
  <Lamp at="2.25,1.25" span="1.75x0.5" count={12} level={9} peak={3} orientation="horizontal" />
  <Lamp at="2.25,1.75" span="1.75x0.5" count={4} level={2} tone="attention" orientation="horizontal" />
</Case></> },
    { title: "Label", text: "Use `label` for the lamp's name. It prints beside the lens in the ink of the surface under it, and a screen reader hears it. Give it room, such as a 1x0.25 span. A long label ends in an ellipsis.", node: <><Case cols={3} rows={1} bed="none" aria-label="Labelled lamps">
  <Lamp at="1.25,1.25" span="1x0.25" label="Power" on />
  <Lamp at="1.25,1.5" span="1x0.25" label="Battery" tone="alert" />
  <Lamp at="2.25,1.25" span="1x0.25" label="Clock" tone="ok" on />
  <Lamp at="2.25,1.5" span="1x0.25" label="MIDI" tone="ok" />
</Case></> },
    { title: "Tone", text: "Use `tone` for the colour it lights in, and `on` to light it. Use `tone` only for state.", node: <><Case cols={2} rows={1} bed="none" aria-label="Tones">
  <Lamp at="1.25,1.25" span="0.25x0.5" on />
  <Lamp at="1.5,1.25" span="0.25x0.5" on tone="ok" />
  <Lamp at="1.75,1.25" span="0.25x0.5" on tone="attention" />
  <Lamp at="2,1.25" span="0.25x0.5" on tone="alert" />
  <Lamp at="2.25,1.25" span="0.25x0.5" on tone="mode" />
  <Lamp at="2.5,1.25" span="0.25x0.5" />
</Case></> },
    { title: "With a key", text: "Put a lamp on the case beside or under a key, for what the key controls. A lamp is separate from the key, so it can show a state the key doesn't own.", node: <><Case cols={3} rows={1.75} aria-label="Keys with lamps">
  <Pocket at="1,1" span="3x1">
    <Key legend="Play" />
    <Key legend="Rec" />
    <Key legend="Loop" />
  </Pocket>
  <Lamp at="1.25,2.25" span="0.75x0.25" label="Play" tone="ok" on />
  <Lamp at="2.25,2.25" span="0.75x0.25" label="Rec" tone="alert" />
  <Lamp at="3.25,2.25" span="0.75x0.25" label="Loop" tone="attention" on />
</Case></> },
  ],
  part: "Lamp",
  behaviour: "It has no moving part and makes no sound.",
  a11y: [
    "A single lamp is read as an image named by its label and state, such as \"Rec: on\".",
    "A ladder is read as a meter, named by its label, with its level out of its count.",
    "It never takes focus.",
  ],
  related: ["key", "meter", "display"],
})
