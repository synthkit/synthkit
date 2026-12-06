import * as React from "react"
import { Dial } from "@/components/synthkit/dial"
import { Case } from "@/components/synthkit/case"
import { Print } from "@/components/synthkit/print"
import { Blank } from "@/components/synthkit/blank"
import { SlideSwitch } from "@/components/synthkit/slide-switch"
import USAGE from "@docs/usage/print.tsx?raw"
import { ComponentPage } from "@docs/part-page"

export const PrintPage = () => ComponentPage({
  use: [
    "Use it to name the instrument on its case.",
    "Group parts that work together, such as a filter's three dials, with a line or a titled box.",
    "Mark a socket or a switch with a word or a glyph. Join a knob to its switch with ticks.",
  ],
  anatomy: [
    ["Text", "A label in small capitals, the instrument's name, or a plain line of text."],
    ["Subtitle", "Small type beside a name, with `subtitle`."],
    ["Glyph", "A mark before the text, with `glyph`."],
    ["Line", "A 1px line along one edge, or a box round all four. A top line breaks round its text."],
    ["Ticks", "A short tick at each end of a single line, with `ticks`."],
  ],
  spans: ["2x1", "Any size from a quarter cell. The text is centred in the span's height. The line runs just inside the Print's cells. A box round a group takes the group's span plus a quarter cell on each lined side. A top line labelling a row is drawn at the top of its span, so give it a quarter cell and set it straight on the row: any more height leaves a gap under the line. A part that reaches the line is crossed by it, and the Case warns."],
  title: "Print", lede: "Print is ink on the case, such as the instrument's name, a group's title or a line that groups parts.",
  install: "print",
  usage: { file: "name-plate.tsx", code: USAGE },
  main: { minH: 280, node: <><Case cols={7.25} rows={2.75} bed="none" aria-label="IN-5 Filter">
  <Print at="1,1" span="7.25x1" size="name" text="IN-5" subtitle="Filter" />
  <Print at="1,2" span="3.5x1.75" line="box" text="Low pass" />
  <Dial at="1.25,2.5" flush knob="cylinder" label="Cut" />
  <Dial at="2.25,2.5" flush knob="cylinder" label="Res" />
  <Dial at="3.25,2.5" flush knob="cylinder" label="Env" />
  <Print at="4.75,2" span="3.5x1.75" line="box" text="High pass" />
  <Dial at="5,2.5" flush knob="cylinder" label="Cut" />
  <Dial at="6,2.5" flush knob="cylinder" label="Res" />
  <Dial at="7,2.5" flush knob="cylinder" label="Env" />
</Case></> },
  examples: [
    { title: "Size", text: "Use `size` for the text. `label` (the default) prints in small capitals, `name` prints a name, and `body` a plain line. Use `subtitle` for small type beside a name.", node: <><Case cols={5} rows={3} bed="none" aria-label="Sizes">
  <Print at="1,1" span="5x1" text="Tone" />
  <Print at="1,2" span="5x1" size="name" text="IN-4" subtitle="Synth" />
  <Print at="1,3" span="5x1" size="body" text="Two oscillators, one filter, 25 keys" />
</Case></> },
    { title: "Line", text: "Use `line` for a line along one edge of the span, or `line=\"box\"` for all four; the default is `none`. Give a top or box line some text, and the line breaks round it. Text longer than the span ends in an ellipsis.", node: <><Case cols={6} rows={2.5} bed="none" aria-label="Lines">
  <Print at="1,1" span="1x1" line="box" />
  <Print at="2.25,1" span="1x1" line="top" />
  <Print at="3.5,1" span="1x1" line="bottom" />
  <Print at="4.75,1" span="1x1" line="left" />
  <Print at="1,2.25" span="2x1.25" line="box" text="Filter" />
  <Print at="3.5,2.25" span="2x1.25" line="top" text="Amp" />
</Case></> },
    { title: "Glyph", text: "Use `glyph` for a mark from [Glyphs](glyphs), before the text or on its own.", node: <><Case cols={5} rows={1} bed="none" aria-label="Glyphs">
  <Print at="1,1" span="2x1" glyph="headphones" text="Phones" />
  <Print at="3,1" span="2x1" glyph="power" text="Power" />
  <Print at="5,1" span="1x1" glyph="power" align="center" />
</Case></> },
    { title: "Align", text: "Use `align` to place the text across its span: `start` (the default), `center` or `end`.", node: <><Case cols={4} rows={3} bed="none" aria-label="Alignment">
  <Print at="1,1" span="4x1" line="bottom" text="Start" />
  <Print at="1,2" span="4x1" line="bottom" text="Center" align="center" />
  <Print at="1,3" span="4x1" line="bottom" text="End" align="end" />
</Case></> },
    { title: "Ticks", text: "Use `ticks` for a short tick at each end of a single line, pointing in. It joins a knob to its switch.", node: <><Case cols={1.25} rows={2} bed="none" aria-label="Ticks">
  <Print at="1,1" span="0.25x2" line="left" ticks />
  <Dial at="1.25,1" flush label="Vol" />
  <SlideSwitch at="1.25,2" flush options={["−", "Mod", "+"]} defaultValue="Mod" />
</Case></> },
    { title: "Ink", text: "A Print takes the ink of the surface under it. Give it the material of a Blank and write it after the Blank, and it prints in that surface's ink, like a name on a plate. Use `ink` for a palette colour instead, such as a coloured name; pick one that reads on its surface.", node: <><Case cols={4} rows={2} bed="none" aria-label="Ink">
  <Blank at="1,1" span="4x1" material="lathe" screws />
  <Print at="1,1" span="4x1" material="lathe" size="name" text="IN-4" subtitle="Synth" align="center" />
  <Print at="1,2" span="4x1" size="name" text="IN-4" subtitle="Synth" ink="navy" align="center" />
</Case></> },
  ],
  part: "Print",
  behaviour: "It has no moving part and makes no sound.",
  a11y: [
    "With text, it is read as that text. Without text, a screen reader skips it.",
    "It never takes focus.",
  ],
  related: ["case", "jack", "screw"],
})
