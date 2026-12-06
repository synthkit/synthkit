import * as React from "react"
import { Key } from "@/components/synthkit/key"
import { Dial } from "@/components/synthkit/dial"
import { Blank } from "@/components/synthkit/blank"
import { Case, Pocket } from "@/components/synthkit/case"
import { Screw } from "@/components/synthkit/screw"
import USAGE from "@docs/usage/screw.tsx?raw"
import { ComponentPage } from "@docs/part-page"

export const ScrewPage = () => ComponentPage({
  use: [
    "Use it to hold down a panel at its corners, or along a rail.",
    "Grilles and Blanks draw their own screws, so they don't need these.",
  ],
  anatomy: [
    ["Head", "A pan head, domed and standing proud of the case. It is 0.16 of a cell across, or 0.24 when large."],
    ["Drive", "The cut in the head, a slot, a cross or a hex socket, or none."],
  ],
  spans: ["0.25x0.25", "0.25x0.25 or larger. The head keeps its size, centred, so a quarter cell fits either size into a corner."],
  title: "Screw", lede: "A Screw is a screw head, centred in its cells. Put it at a corner of a panel or along a rail.",
  install: "screw",
  usage: { file: "screwed-panel.tsx", code: USAGE },
  main: { minH: 240, node: <><Case cols={4} rows={1.5} aria-label="Screws">
  <Pocket at="1.5,1.25" span="3x1">
    <Key legend="A" />
    <Key legend="B" />
    <Key legend="C" />
  </Pocket>
  <Screw at="1,1" drive="cross" />
  <Screw at="4.75,1" drive="cross" />
  <Screw at="1,2.25" drive="cross" />
  <Screw at="4.75,2.25" drive="cross" />
</Case></> },
  examples: [
    { title: "Drive", text: "Use `drive` for the cut in the head: `none` (a plain dome), `slot`, `cross` or `hex`. The cut stays put when the sun moves.", node: <><Case cols={4} rows={1} bed="none" aria-label="Drives">
  <Screw at="1,1" span="1x1" />
  <Screw at="2,1" span="1x1" drive="slot" />
  <Screw at="3,1" span="1x1" drive="cross" />
  <Screw at="4,1" span="1x1" drive="hex" />
</Case></> },
    { title: "Size", text: "Use `size` for the head: `small` (the default) for a panel screw, or `large` for a rack screw or bolt. Both fit a quarter cell, so either sits in a corner.", node: <><Case cols={3} rows={1} bed="none" aria-label="Sizes">
  <Screw at="1,1" span="1x1" drive="cross" />
  <Screw at="2,1" span="1x1" drive="cross" size="large" />
  <Screw at="3,1" span="1x1" drive="hex" size="large" />
</Case></> },
    { title: "Material", text: "Use `material` for the head. The default is Lathe, the same steel as the screws a Blank or Grille draws.", node: <><Case cols={3} rows={1} bed="none" material="night" aria-label="Materials">
  <Screw at="1,1" span="1x1" drive="hex" />
  <Screw at="2,1" span="1x1" drive="hex" material="alloy" />
  <Screw at="3,1" span="1x1" drive="hex" material="night" />
</Case></> },
    { title: "Along a rail", text: "Space screws along a strip to hold it down. A Screw lies over the part under it, so the Case doesn't warn.", node: <><Case cols={4} rows={1.5} bed="none" aria-label="Rail">
  <Blank at="1,1" span="4x0.5" material="night" />
  <Screw at="1,1" span="0.5x0.5" drive="hex" />
  <Screw at="2.75,1" span="0.5x0.5" drive="hex" />
  <Screw at="4.5,1" span="0.5x0.5" drive="hex" />
  <Dial at="1,1.5" flush label="Bass" />
  <Dial at="2,1.5" flush label="Mid" />
  <Dial at="3,1.5" flush label="Treble" />
  <Dial at="4,1.5" flush label="Level" />
</Case></> },
  ],
  part: "Screw",
  behaviour: "It has no moving part and makes no sound.",
  a11y: [
    "A screen reader skips it, as it does nothing.",
    "It never takes focus.",
  ],
  related: ["grille", "blank", "print"],
})
