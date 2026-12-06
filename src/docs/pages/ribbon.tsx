import * as React from "react"
import { Ribbon } from "@/components/synthkit/ribbon"
import { Keybed } from "@/components/synthkit/keybed"
import { Case } from "@/components/synthkit/case"
import USAGE from "@docs/usage/ribbon.tsx?raw"
import { ComponentPage } from "@docs/part-page"
import { useSynth } from "@/lib/sounds"

/* The lead demo plays: the keybed into a synth voice from lib/sounds, at its own settings, with Pitch on its bend and
   Mod on its vibrato. Nothing else, so the strips are the point. */
function RibbonSynth() {
  const [bend, setBend] = React.useState(50)
  const [mod, setMod] = React.useState(0)
  const synth = useSynth({ bend, mod })
  return (
    <Case cols={10} rows={2} bed="none" aria-label="Keys with touch strips">
      <Ribbon at="1,1" span="0.75x2" orientation="vertical" flush label="Pitch" spring value={bend} onValueChange={setBend} />
      <Ribbon at="2,1" span="0.75x2" orientation="vertical" flush label="Mod" value={mod} onValueChange={setMod} />
      <Keybed at="3,1" keys={8} shortcuts onNoteChange={(note, down, midi) => (down ? synth.noteOn(midi) : synth.noteOff(midi))} />
    </Case>
  )
}

export const RibbonPage = () => ComponentPage({
  use: [
    "Use it to play pitch or modulation with a finger along a strip, beside a keybed.",
    "Touch the strip to jump straight to a place in a range.",
    "For a value shown by a moving cap, use a Fader.",
  ],
  anatomy: [
    ["Body", "The base the strip is set into."],
    ["Strip", "A flat, dark touch strip, level with the surface. Nothing on it moves."],
    ["Lights", "A row of lights along the strip, lit up to the value. With `spring`, they light from the centre to the value."],
    ["Label", "Printed on the body."],
  ],
  spans: ["3x1 · 1x3", "Horizontal 2x0.5 or longer (a label needs 1 row), vertical 0.5x2 or longer. Beside a keybed, make it as long as the keys, such as 0.75x2 at two rows."],
  title: "Ribbon", lede: "A Ribbon is a touch strip. Touch it and the value jumps to your finger, and slide along it to move the value.",
  install: "ribbon",
  usage: { file: "pitch-strip.tsx", code: USAGE },
  main: { minH: 240, node: <RibbonSynth />, compact: true, code: `const [bend, setBend] = React.useState(50)
const [mod, setMod] = React.useState(0)
const synth = useSynth({ bend, mod })

<Case cols={10} rows={2} bed="none">
  <Ribbon at="1,1" span="0.75x2" orientation="vertical" flush label="Pitch" spring value={bend} onValueChange={setBend} />
  <Ribbon at="2,1" span="0.75x2" orientation="vertical" flush label="Mod" value={mod} onValueChange={setMod} />
  <Keybed at="3,1" keys={8} shortcuts
    onNoteChange={(note, down, midi) => (down ? synth.noteOn(midi) : synth.noteOff(midi))} />
</Case>` },
  examples: [
    { title: "Size", text: "Use `span` for its length and depth. A label needs a cell's height, so at half a cell, such as 2x0.5, name it with `aria-label`.", node: <><Ribbon span="3x1" label="Mod" defaultValue={60} />
<Ribbon span="2x0.5" aria-label="Mod" defaultValue={60} /></> },
    { title: "Tone", text: "Use `tone` for the colour of its lights.", node: <><Ribbon label="Mod" defaultValue={60} tone="ok" />
<Ribbon label="Mod" defaultValue={60} tone="attention" /></> },
    { title: "Orientation", text: "Use orientation=\"vertical\" to stand it up. Its default span becomes 1x3.", node: <><Ribbon orientation="vertical" label="Pitch" spring />
<Ribbon orientation="vertical" label="Mod" defaultValue={50} /></> },
    { title: "Spring", text: "Use `spring` for a pitch strip that returns to the centre of its range when you lift your finger. Its lights then run from the centre to the value. Without `spring`, it holds where you leave it, lit from the start.", node: <><Ribbon label="Pitch" spring defaultValue={70} />
<Ribbon label="Mod" defaultValue={70} /></> },
    { title: "Flush", text: "Use `flush` to drop the body, so the strip is set straight into the case. It takes the surface under it.", node: <><Case cols={4} rows={1} bed="none" aria-label="Flush strip">
  <Ribbon at="1,1" span="4x1" flush label="Pitch" spring />
</Case></> },
    { title: "Disabled", text: "Use `disabled` to lock it.", node: <><Ribbon label="Mod" defaultValue={60} disabled /></> },
  ],
  part: "Ribbon",
  keys: [["↑ · ↓ · ← · →", "5% of the range. With spring it returns when you let go of the key."], ["Page Up · Page Down", "20% of the range."], ["Home · End", "To the minimum or maximum."]],
  behaviour: [
    "It has no travel. Touch the strip and the value jumps to your finger.",
    "With `spring`, it returns to the centre on the shared spring (stiffness 11000, damping 200) when you lift your finger.",
    "It makes no sound.",
  ],
  a11y: [
    "Read as a slider, named by its label, with its value.",
  ],
  related: ["fader", "wheel", "stick"],
})
