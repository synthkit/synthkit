import * as React from "react"
import { SynthKit, type Material, type Density } from "@/lib/synthkit"
import { Key } from "@/components/synthkit/key"
import { Fader } from "@/components/synthkit/fader"
import { Dial } from "@/components/synthkit/dial"
import { Display } from "@/components/synthkit/display"
import { Case, Pocket } from "@/components/synthkit/case"
import { Pad } from "@/components/synthkit/pad"
import { Keybed } from "@/components/synthkit/keybed"
import { Glyph } from "@/lib/glyphs"
import USAGE from "@docs/usage/case.tsx?raw"
import { ComponentPage } from "@docs/part-page"
import { href } from "@docs/nav"
import { H3, P, Props } from "@docs/page"
import TABLES from "virtual:props"

export const CasePage = () => ComponentPage({
  use: [
    "Use it for any instrument. It is what the parts sit in.",
    "For a bare case with only flush parts and print, use `bed=\"none\"`.",
    "For a wider margin round the parts, set `--sk-frame` on the Case, as a length such as `24px`, rather than starting the parts in from the grid. The case's corner is the bed's corner plus the frame, so its corners round with it. `--sk-radius` rounds every part, not only the case.",
    "Where the keys stand in a plate round them, rather than sit in a recess, use `mat`: a rubber plate edged with a seam. It stands for a plate that sits proud of the case as well as one level with it.",
  ],
  anatomy: [
    ["Frame", "The case surface round the grid. By default it is twice the corner radius. The case's corner is the bed's corner plus the frame."],
    ["Bed", "The dark recess the keys sit in, as one full bed or a Pocket for each island. With `mat`, a rubber plate edged with a seam."],
    ["Grid", "The cells parts are placed on, a [seam](glossary#seam) apart."],
  ],
  title: "Case", lede: "A Case is the body of an instrument. It holds parts on its grid, and each part sets its place and size in cells.",
  install: "case",
  usage: { file: "channel.tsx", code: USAGE },
  main: { minH: 240, node: <><Case cols={4} rows={3} aria-label="Channel">
  <Display at="1,1" span="4x1" label="Level" value="72" unit="%" />
  <Fader at="1,2" span="1x2" label="L" />
  <Fader at="2,2" span="1x2" label="R" />
  <Dial at="3,2" span="2x2" label="Pan" min={-50} max={50} defaultValue={0} cap="carbon" />
</Case></> },
  examples: [
    { title: "Pockets", text: "Place a `Pocket` for each island of bed, and write its parts inside it. Once a case has a Pocket, the bed is only in its pockets, and touching pockets join into one. Outside them, the case shows. Pocket's props and rules are under Props.", node: <><Case cols={7} rows={2.25} aria-label="Drum machine">
  <Display at="1,1" span="3.5x1" label="Pattern A" value="120" />
  <Dial at="4.75,1" flush knob="cylinder" label="Tempo" />
  <Pocket at="6,1" span="2x1">
    <Key legend={<Glyph name="play" />} aria-label="Play" />
    <Key legend={<Glyph name="stop" />} aria-label="Stop" />
  </Pocket>
  <Pocket at="1,2.25" span="7x1">
    <Pad legend="Kick" />
    <Pad legend="Snare" />
    <Pad legend="Hat" />
    <Pad legend="Clap" />
    <Pad legend="Tom" />
    <Pad legend="Rim" />
    <Pad legend="Ride" />
  </Pocket>
</Case></> },
    { title: "Spacing", text: "Parts in a Pocket sit a seam apart. Give the Pocket `perRow` to set them in rows of that many, with the room its span leaves over shared evenly between and round them.", node: <><Case cols={5} rows={2.25} aria-label="Spacing">
  <Pocket at="1,1" span="5x1">
    <Key legend="A" /><Key legend="B" /><Key legend="C" />
  </Pocket>
  <Pocket at="1,2.25" span="5x1" perRow={3}>
    <Key legend="A" /><Key legend="B" /><Key legend="C" />
  </Pocket>
</Case></> },
    { title: "Mat", text: "Use `mat` to set every bed in the case as a rubber plate the keys stand in, in place of a recess, edged with a seam that is lit on the side away from the sun and shaded on the side toward it. Rubber keys and pads stand up out of it with no dark ring. It reaches pockets and a Keybed's bed alike.", node: <><Case material="night" cols={7} rows={4.5} mat aria-label="Mat">
  <Pocket at="1,1" span="7x1" perRow={4}>
    <Key profile="rubber" legend="Arp" legendAt="center" legendSize="word" />
    <Key profile="rubber" legend="Hold" legendAt="center" legendSize="word" />
    <Key profile="rubber" legend="Seq" legendAt="center" legendSize="word" />
    <Key profile="rubber" legend={["Play", "Stop"]} legendAt="center" legendSize="word" />
  </Pocket>
  <Keybed at="1,2.5" profile="rubber" color="carbon" indicator="bar" tone="plain" keys={7} rows={3} octaves={false} held={["E3"]} />
</Case></> },
    { title: "Size", text: "Use `cols` and `rows` for the grid size, in cells. Without `rows`, it is as tall as its parts.", node: <><Case cols={2} rows={1} aria-label="Two cells">
  <Dial label="Vol" />
  <Key legend={<Glyph name="play" />} aria-label="Play" />
</Case>
<Case cols={4} rows={1} aria-label="Four cells">
  <Dial label="Vol" />
  <Dial label="Tone" />
  <Key legend={<Glyph name="play" />} aria-label="Play" />
  <Key legend={<Glyph name="record" />} aria-label="Record" tone="alert" />
</Case></> },
    { title: "Density", text: "Use `density` to scale everything in the case: `compact` (56px cells), `default` (72px) or `large` (88px).", node: <><Case density="compact" cols={2} rows={1} aria-label="Compact">
  <Dial label="Vol" />
  <Key legend={<Glyph name="play" />} aria-label="Play" />
</Case>
<Case cols={2} rows={1} aria-label="Default">
  <Dial label="Vol" />
  <Key legend={<Glyph name="play" />} aria-label="Play" />
</Case>
<Case density="large" cols={2} rows={1} aria-label="Large">
  <Dial label="Vol" />
  <Key legend={<Glyph name="play" />} aria-label="Play" />
</Case></> },
    { title: "Material", text: "Use `material` for the case. Parts in it that set no material of their own take the case's. A case left at its default is Alloy, with Studio parts. To give its parts another material, wrap the case in a `<SynthKit>`. Display, Screw, Keybed and Jack keep their own.", node: <><Case cols={3} rows={1} aria-label="Alloy">
  <Key legend={<Glyph name="play" />} aria-label="Play" />
  <Key legend={<Glyph name="record" />} aria-label="Record" tone="alert" />
  <Dial label="Vol" />
</Case>
<Case material="night" cols={3} rows={1} aria-label="Night">
  <Key legend={<Glyph name="play" />} aria-label="Play" />
  <Key legend={<Glyph name="record" />} aria-label="Record" tone="alert" />
  <Dial label="Vol" />
</Case>
<SynthKit material="studio">
  <Case material="night" cols={3} rows={1} aria-label="Night with Studio parts">
    <Key legend={<Glyph name="play" />} aria-label="Play" />
    <Key legend={<Glyph name="record" />} aria-label="Record" tone="alert" />
    <Dial label="Vol" />
  </Case>
</SynthKit></> },
    { title: "Grid lines", text: "Use `grid` to draw the cell lines while you lay out a case. Parts land on whole cells, quarters, or eighths for centring.", node: <><Case cols={4} rows={2} grid aria-label="Layout">
  <Display at="1,1" span="2x1" label="Track 1" value="0:42" />
  <Dial at="3,1" span="2x2" label="Vol" />
  <Key at="1,2" legend={<Glyph name="play" />} aria-label="Play" />
  <Key at="2,2" legend={<Glyph name="stop" />} aria-label="Stop" />
</Case></> },
  ],
  part: "Case",
  more: <>
    <H3 id="pocket">Pocket</H3>
    <P>A Pocket is an island of dark bed that holds the parts written in it. It comes with Case. A Case with no Pocket has one full bed, or none with <code>bed="none"</code>. Once you place a Pocket, the bed is only where pockets sit.</P>
    <ul className="my-3 max-w-[66ch] list-disc space-y-1 pl-5 text-[17px] leading-relaxed text-[var(--body)]">
      <li>The parts written inside a Pocket sit in it. They flow in order, left to right then down. <code>at</code> on one of them counts from the pocket's own corner.</li>
      <li>A Pocket must be a direct child of the Case. Inside a fragment or another component, it isn't found and nothing is cut.</li>
      <li>Touching or overlapping pockets join into one outline, with rounded corners inside and out.</li>
      <li>To space the parts apart, give the pocket <code>perRow</code>: it sets them in rows of that many and shares the room its span leaves over evenly between and round them. Twelve 1x1 keys in a 7x2.5 pocket with <code>perRow={"{6}"}</code> stand a seventh of a cell apart across and a sixth down. The parts then take no <code>at</code>.</li>
      <li>Each outline sits half a seam outside its cells. That makes the dark rim round the keys as wide as the seam between them.</li>
      <li>A pocket's bed is set on the Case, for every bed at once: <code>bedColor</code> colours it, and <code>mat</code> makes it a rubber plate edged with a seam, which rubber keys stand up out of, in place of a recess.</li>
      <li>Print and flush parts inside a Pocket take Carbon, so their ink is light.</li>
      <li>To give the keys in a pocket the same props, write them once and spread them: <code>{`const fn = { profile: "rubber", legendAt: "center" } as const`}</code>, then <code>{`<Key {...fn} legend="SEL" />`}</code>. Each key still says what it is.</li>
      <li>Outside the pockets, or with <code>bed="none"</code>, a part sits on the case. Keys, knobs, faders and switches stand on a body of their own. Give them <code>flush</code> there, or the console warns. A frame key brings its own black frame, so it needs neither.</li>
      <li>A key's caption is printed in the quarter cell under it. Make the pocket a quarter cell taller to hold it on the bed.</li>
      <li>A <a href={href("keybed")}>Keybed</a> brings its own bed, so it needs no Pocket.</li>
      <li>The bed is dark Carbon. To colour it, give the Case <code>bedColor</code>: every bed in it, a Keybed's too, becomes a dark tone of that colour, such as <code>bedColor="brick"</code> under brick keys on a brick case.</li>
      <li>A bed is a recess. Give the Case <code>mat</code> to make every bed in it a rubber mat instead: a plate a little darker than its colour, edged with a fine seam, like the edge round a trackpad: lit on the side away from the sun and shaded on the side toward it. Rubber keys and pads on it stand up out of the mat, with no dark ring round them. With <code>bedColor</code> set to the case's colour, keys, mat and case read as one moulding.</li>
    </ul>
    <Props rows={TABLES.Pocket.props} />
  </>,
  behaviour: "It has no moving part and makes no sound.",
  a11y: [
    "With `aria-label`, it is read as a group named for the instrument, before its parts.",
    "It never takes focus.",
  ],
  related: ["stage", "blank", "print", "keyboard", "keypad", "pad-bank"],
})
