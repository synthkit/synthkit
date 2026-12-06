import * as React from "react"
import { Key } from "@/components/synthkit/key"
import { Dial } from "@/components/synthkit/dial"
import { Display } from "@/components/synthkit/display"
import { Case, Pocket } from "@/components/synthkit/case"
import { Grille } from "@/components/synthkit/grille"
import USAGE from "@docs/usage/grille.tsx?raw"
import { ComponentPage } from "@docs/part-page"

export const GrillePage = () => ComponentPage({
  use: [
    "Use it for a speaker on an instrument.",
    "It also makes a vent, or texture on an empty part of a case.",
  ],
  anatomy: [
    ["Panel", "The raised plate the pattern is cut into, square or a round disc. A flush grille has none."],
    ["Pattern", "Holes, slots or woven wire, cut through to the dark behind. The sun lights each hole's far wall."],
    ["Screws", "One at each corner of a square panel, with `screws`."],
  ],
  spans: ["2x2", "1x1 or larger, either way. A round grille is a disc as wide as its shorter side."],
  title: "Grille", lede: "A Grille is a speaker grille, a panel cut with holes or slots or covered in woven wire. It comes square or round.",
  install: "grille",
  usage: { file: "speaker.tsx", code: USAGE },
  main: { minH: 260, node: <><Case cols={8.75} rows={2} bed="none" aria-label="Speakers">
  <Grille at="1,1" span="2x2" pattern="woven" />
  <Grille at="3.25,1" span="2x2" pattern="rings" shape="round" />
  <Grille at="5.5,1" span="2x2" pattern="split" />
  <Grille at="7.75,1" span="1x2" pattern="louvres" />
</Case></> },
  examples: [
    { title: "Pattern", text: "Use `pattern` for the holes: `holes` (the default), `mesh`, a fine pinhole texture, `embossed`, a circle of holes with pressed dimples round them, and `rings`, round holes in rings. The slot patterns are `louvres`, which run the full width, `split`, a circle of slots split down the middle, and `bars`, a circle of upright slots. `woven` is wire over the dark behind, each wire lit across its round; it takes the panel's material, so Lathe or Alloy gives bare metal.", node: <><Grille />
<Grille pattern="mesh" />
<Grille pattern="embossed" />
<Grille pattern="rings" />
<Grille pattern="louvres" />
<Grille pattern="split" />
<Grille pattern="bars" />
<Grille pattern="woven" material="lathe" /></> },
    { title: "Shape", text: "Use `shape=\"round\"` for a round plate, centred, as wide as the grille's shorter side. Each pattern works on it, with only whole holes and slots inside the rim.", node: <><Grille shape="round" />
<Grille shape="round" pattern="louvres" material="night" />
<Grille shape="round" pattern="woven" /></> },
    { title: "Screws", text: "Use `screws` for a screw at each corner of a square panel. The pattern keeps clear of them.", node: <><Grille material="night" />
<Grille material="night" screws /></> },
    { title: "Size", text: "Use `span` for any size from one cell, either way. Holes and louvres fill a long panel with whole holes, and the round patterns stay round and centred.", node: <><Grille span="1x1" />
<Grille span="4x1" pattern="louvres" />
<Grille span="4x2" pattern="split" /></> },
    { title: "Flush", text: "Use `flush` to cut the pattern straight into the case, with no panel. It takes the surface under it.", node: <><Case cols={3} rows={2} bed="none" aria-label="Flush grille">
  <Grille at="1,1" span="3x2" flush pattern="louvres" />
</Case></> },
  ],
  part: "Grille",
  behaviour: "It has no moving part and makes no sound.",
  a11y: [
    "A screen reader skips it, as it does nothing.",
    "It never takes focus.",
  ],
  related: ["blank", "screw", "jack"],
})
