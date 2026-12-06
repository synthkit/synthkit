import * as React from "react"
import { Case, Pocket } from "@/components/synthkit/case"
import { Pad } from "@/components/synthkit/pad"
import { Display } from "@/components/synthkit/display"
import { useDrums, DRUMS, type Drum } from "@/lib/sounds"
import USAGE from "@docs/usage/pad.tsx?raw"
import { ComponentPage } from "@docs/part-page"

const LEGEND: Record<Drum, string> = { kick: "Kick", snare: "Snare", hat: "Hat", clap: "Clap", tom: "Tom", open: "Open", rim: "Rim", ride: "Ride", crash: "Crash" }
/** The computer key that strikes each pad: the left three columns of the letter keys, laid out as the pads are. */
const KEYS: Record<Drum, string> = { kick: "q", snare: "w", hat: "e", clap: "a", tom: "s", open: "d", rim: "z", ride: "x", crash: "c" }
/** Strike a pad and it plays its drum at the velocity of the hit, and the screen shows the pad and the velocity. */
function PlayDemo({ keys = false }: { /** Lets the computer keys strike the pads. Only one set of pads on a page takes them. */ keys?: boolean }) {
  const drums = useDrums()
  const [hit, setHit] = React.useState("—")
  return (
    <Case cols={3} rows={4.25} material="field" aria-label="Drum pads">
      <Display at="1,1" span="3x1" label="Last hit" value={hit} />
      <Pocket at="1,2.25" span="3x3">
        {DRUMS.map((d) => (
          <Pad key={d} legend={LEGEND[d]} shortcut={keys ? KEYS[d] : undefined}
            onPressedChange={(down, v) => { if (down) { drums.play(d, v); setHit(`${LEGEND[d]} ${Math.round(v * 127)}`) } }} />
        ))}
      </Pocket>
    </Case>
  )
}

export const PadPage = () => ComponentPage({
  use: [
    "Use it to play drums and samples. How hard you hit it is the velocity.",
    "A grid of pads can light as they play, or to show what is loaded.",
    "For a key with a legend and a full press, use a Key.",
  ],
  anatomy: [
    ["Well", "The dark recess the pad sits in, its [well](glossary#well). It shows as an even rim round the pad."],
    ["Rubber", "The square you strike, in matte Graphite by default. It goes down half as far as a key, with a duller sound."],
    ["Indicator", "Light from one LED under the middle of the pad, in its tone, while pressed or lit. It fills the rubber, brightest over the LED, and a little leaks into the gap round the pad. With `indicator=\"ring\"` the rubber stays unlit and the light shows round it. The legend prints dark over a bright tone and light over a deep one."],
    ["Legend", "Printed small in the top-left corner."],
  ],
  spans: ["1x1", "0.5x0.5 or larger, in any proportion. Pads usually sit in a Pocket, a grid of them sharing one bed."],
  title: "Pad", lede: "A Pad is a drum pad, a square of rubber you strike. It reports how hard you hit it, and lights in its tone as it plays.",
  install: "pad",
  usage: { file: "kick.tsx", code: USAGE },
  main: { minH: 280, node: <PlayDemo keys />, code: `const drums = useDrums()

<Pocket at="1,2.25" span="3x3">
  <Pad legend="Kick" shortcut="q" onPressedChange={(down, v) => down && drums.play("kick", v)} />
  <Pad legend="Snare" shortcut="w" onPressedChange={(down, v) => down && drums.play("snare", v)} />
  <Pad legend="Hat" shortcut="e" onPressedChange={(down, v) => down && drums.play("hat", v)} />
  <Pad legend="Clap" shortcut="a" onPressedChange={(down, v) => down && drums.play("clap", v)} />
  <Pad legend="Tom" shortcut="s" onPressedChange={(down, v) => down && drums.play("tom", v)} />
  <Pad legend="Open" shortcut="d" onPressedChange={(down, v) => down && drums.play("open", v)} />
  <Pad legend="Rim" shortcut="z" onPressedChange={(down, v) => down && drums.play("rim", v)} />
  <Pad legend="Ride" shortcut="x" onPressedChange={(down, v) => down && drums.play("ride", v)} />
  <Pad legend="Crash" shortcut="c" onPressedChange={(down, v) => down && drums.play("crash", v)} />
</Pocket>` },
  play: "Strike a pad to play its drum. On your own keyboard, Q W E, A S D and Z X C strike the three rows. The screen shows the last hit and its velocity.",
  examples: [
    { title: "Size", text: "Use `span` for its size, from half a cell, in any proportion.", node: <><Pad span="1.5x1.5" legend="Big" />
<Pad legend="1x1" />
<Pad span="0.5x0.5" /></> },
    { title: "Material", text: "Use `color` or `material` for the rubber. It is matte Graphite by default. Here are Graphite, Fog and Carbon.", node: <><Pad legend="Kick" />
<Pad legend="Snare" color="fog" />
<Pad legend="Hat" color="carbon" /></> },
    { title: "Light", text: "Use `lit` to keep a pad lit for state held elsewhere, such as the playing step or a loaded sound. Use `tone` for its colour, `active` by default. A pad also lights while pressed.", node: <><Pad legend="1" lit />
<Pad legend="2" />
<Pad legend="3" lit tone="ok" />
<Pad legend="4" lit tone="alert" /></> },
    { title: "Indicator", text: "Use `indicator` for its form: `cap`, the rubber lit through (the default), or `ring`, the rubber left unlit and the gap round it lit. The light is the pad's own, so it stays put whatever the sun.", node: <><Pad legend="Cap" lit tone="mode" />
<Pad legend="Ring" indicator="ring" lit tone="mode" />
<Pad legend="Ring" indicator="ring" lit tone="ok" color="chalk" /></> },
    { title: "Velocity", text: "`onPressedChange` gets `true` and the [velocity](glossary#velocity), from 0 to 1, when the pad is struck, and `false` when let go. Velocity comes from pen or touch pressure, where the device reports it. A mouse or a key strikes at full velocity. `onPressureChange` reports how hard it is held, as aftertouch, on devices that report pressure.", node: <PlayDemo />, code: `<Pad legend="Kick"
  onPressedChange={(down, velocity) => down ? start("kick", velocity) : stop("kick")}
  onPressureChange={(pressure) => bend("kick", pressure)} />` },
    { title: "Disabled", text: "Use `disabled` to lock it. It won't strike, and its shortcut does nothing.", node: <><Pad legend="Kick" />
<Pad legend="Kick" disabled /></> },
  ],
  part: "Pad",
  keys: [
    ["Space · Enter", "Strikes the focused pad at full velocity, while held."],
    ["Its shortcut", "Strikes it, unless you are typing in a text field."],
  ],
  behaviour: [
    "It goes down 2.25% of a cell, half a key's travel, and springs back on the shared spring.",
    "How hard you strike sets the velocity, from 0 to 1, where a pen or touch screen reports pressure. A mouse or a key strikes at 1.",
    "It makes a low, dull knock as it goes down.",
  ],
  a11y: [
    "Read as a button, named by its legend.",
    "A lit pad is described as lit. Pressing it strikes it and leaves it lit.",
  ],
  related: ["key", "keybed", "toggle"],
})
