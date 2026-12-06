import * as React from "react"
import { Key } from "@/components/synthkit/key"
import { Dial } from "@/components/synthkit/dial"
import { Case, Pocket } from "@/components/synthkit/case"
import { Blank } from "@/components/synthkit/blank"
import USAGE from "@docs/usage/blank.tsx?raw"
import { ComponentPage } from "@docs/part-page"

export const BlankPage = () => ComponentPage({
  use: [
    "Use it for a slot a part will fill later.",
    "It can also lay a panel in another material across part of a case.",
    "To sink keys into the dark bed, cut a Pocket in the Case.",
  ],
  anatomy: [
    ["Panel", "The raised plate, in its own material."],
    ["Screws", "One at each corner, with `screws`."],
  ],
  spans: ["1x1", "Any size, from a quarter cell either way. Sizes of 1, 2 and 4 cells line up with parts."],
  title: "Blank", lede: "A Blank is a plain raised panel that fills a slot in a case. It works like a blanking plate in a rack.",
  install: "blank",
  usage: { file: "panel.tsx", code: USAGE },
  main: { minH: 220, node: <><Case cols={4} rows={2} aria-label="Two channels and a blank">
  <Dial label="A" />
  <Dial label="B" />
  <Blank at="3,1" span="2x2" material="field" screws />
  <Key at="1,2" legend="A" />
  <Key at="2,2" legend="B" />
</Case></> },
  examples: [
    { title: "Screws", text: "Use `screws` for a screw at each corner, a tenth of a cell in.", node: <><Blank span="2x1" />
<Blank span="2x1" screws /></> },
    { title: "Size", text: "Use `span` for any size, from a quarter cell either way.", node: <><Blank span="1x1" />
<Blank span="2x1" />
<Blank span="0.5x1" /></> },
    { title: "Material", text: "Use `material`, `finish` or `color` for the panel. Without them, it takes the material of the parts round it.", node: <><Blank span="2x1" material="alloy" />
<Blank span="2x1" material="field" />
<Blank span="2x1" color="brick" /></> },
    { title: "Empty, pocket or blank", text: "A cell with no control can show the case, the bed or a Blank. Leave it empty and the case shows. Cut a [Pocket](glossary#pocket) and the dark [bed](glossary#bed) shows, for keys to sit in. Or fill it with a Blank.", node: <><Case cols={6} rows={1} aria-label="Three ways">
  <Pocket at="1,1" span="2x1">
    <Key legend="A" />
    <Key legend="B" />
  </Pocket>
  <Blank at="5,1" span="2x1" screws />
</Case></> },
  ],
  part: "Blank",
  behaviour: "It has no moving part and makes no sound.",
  a11y: [
    "A screen reader skips it, as it does nothing.",
    "It never takes focus.",
  ],
  related: ["case", "grille", "screw"],
})
