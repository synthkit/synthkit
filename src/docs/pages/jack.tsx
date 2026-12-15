import * as React from "react"
import { Case } from "@/components/synthkit/case"
import { Jack } from "@/components/synthkit/jack"
import USAGE from "@docs/usage/jack.tsx?raw"
import { ComponentPage } from "@docs/part-page"

export const JackPage = () => ComponentPage({
  use: [
    "Use it to show a panel's inputs and outputs, such as audio, phones, sync, MIDI or control voltage.",
  ],
  anatomy: [
    ["Nut", "A hex or round nut in its own material, Lathe by default. The sun lights its flats, and it never turns."],
    ["Hole", "The dark socket, with the lit lip of its sleeve."],
    ["Label", "The jack's name, printed on the surface under or over the nut, in the surface's ink. A cell tall or more, it sits on the same line as a Dial's label."],
  ],
  spans: ["0.5x0.5", "0.5x0.5 or larger. The nut keeps its size, centred with its label. A large jack with a label needs a full cell."],
  title: "Jack", lede: "A Jack is a socket for a cable: a nut round a dark hole. Its name is printed beside it, and it comes mini (3.5 mm) or large (6.35 mm).",
  install: "jack",
  usage: { file: "outputs.tsx", code: USAGE },
  main: { minH: 200, node: <><Case cols={3} rows={1} bed="none" aria-label="Jacks">
  <Jack at="1,1.25" label="In" />
  <Jack at="1.5,1.25" label="Out" />
  <Jack at="2,1.25" label="Sync" />
  <Jack at="2.5,1.25" label="MIDI" />
  <Jack at="3,1" span="1x1" size="large" label="Phones" />
</Case></> },
  examples: [
    { title: "Socket", text: "Use `size` for the socket: `mini`, a 3.5 mm jack (the default), or `large`, a 6.35 mm jack.", node: <><Case cols={2} rows={1} bed="none" aria-label="Jack sizes">
  <Jack at="1,1" span="1x1" label="Mini" />
  <Jack at="2,1" span="1x1" size="large" label="Large" />
</Case></> },
    { title: "Nut", text: "Use `nut` for the nut round the hole, `hex` (the default) or `round`. Use `material` for its metal or colour. A `<SynthKit>` round it doesn't change it.", node: <><Case cols={3} rows={1} bed="none" aria-label="Jack nuts">
  <Jack at="1,1" span="1x1" label="Hex" />
  <Jack at="2,1" span="1x1" nut="round" label="Round" />
  <Jack at="3,1" span="1x1" nut="round" material="night" label="Night" />
</Case></> },
    { title: "Label", text: "Use `label` for its name, printed in the ink of the surface under it. Use `labelAt` to print it over the nut.", node: <><Case cols={2} rows={1} bed="none" aria-label="Jack labels">
  <Jack at="1,1" span="1x1" label="Bottom" />
  <Jack at="2,1" span="1x1" labelAt="top" label="Top" />
</Case></> },
  ],
  part: "Jack",
  behaviour: "It has no moving part, takes no cable and makes no sound.",
  a11y: [
    "A screen reader skips it, as it does nothing.",
    "Name the panel's connections in text where they matter.",
  ],
  related: ["print", "screw", "grille"],
})
