import * as React from "react"
import { Key } from "@/components/synthkit/key"
import { Display } from "@/components/synthkit/display"
import { Dial } from "@/components/synthkit/dial"
import { Case, Pocket } from "@/components/synthkit/case"
import { SynthKit } from "@/lib/synthkit"
import { Stage } from "@/components/synthkit/stage"
import { Grille } from "@/components/synthkit/grille"
import { Print } from "@/components/synthkit/print"
import { PageHead, H2, H3, P, Preview, Demo, Table, BarChoice } from "@docs/page"
import { href } from "@docs/nav"

const STEPS = ["Stage", "Case", "Bed", "Parts", "Fixtures", "Print"] as const
type Step = (typeof STEPS)[number]

/* One small sampler, built up a layer at a time, back to front. Three groups a quarter cell apart: the speaker,
   the screen over its keys, and the level knob. */
export function Build({ upTo }: { upTo: Step }) {
  const n = STEPS.indexOf(upTo) + 1
  return (
    <Stage scene="walnut">
      {n >= 2 && (
        <Case cols={8.5} rows={2.75} material="studio" aria-label="IN-0 Sampler">
          {n >= 3 && <Pocket at="3.25,2.75" span="4x1">{n >= 4 && ["1", "2", "3", "4"].map((l) => <Key key={l} legend={l} />)}</Pocket>}
          {n >= 4 && <Display at="3.25,1.5" span="4x1" flush label="Sample" value="A1" />}
          {n >= 4 && <Dial at="7.5,1.75" span="2x2" flush knob="cylinder" cap="ochre" label="Level" defaultValue={60} />}
          {n >= 5 && <Grille at="1,1.5" span="2x2.25" material="night" screws />}
          {n >= 6 && <Print line="top" at="1,1" span="8.5x0.5" text="IN-0 Sampler" />}
        </Case>
      )}
    </Stage>
  )
}

export function Building() {
  const [upTo, setUpTo] = React.useState<Step>("Print")
  return (
    <>
      <PageHead title="Building an instrument" lede="An instrument is a case on a grid. Parts sit in the case's dark bed or straight on its face, and the case sits on a stage." />
      <div className="mt-6 flex items-center gap-3 text-[13px] text-[var(--ink2)]">
        <span>Layers up to</span>
        <BarChoice label="Layers shown" options={STEPS} value={upTo} onChange={setUpTo} />
      </div>
      <Preview minH={400} bleed code={`<Stage scene="walnut">
  <Case cols={8.5} rows={2.75} material="studio" aria-label="IN-0 Sampler">
    <Pocket at="3.25,2.75" span="4x1">
      <Key legend="1" />
      <Key legend="2" />
      <Key legend="3" />
      <Key legend="4" />
    </Pocket>
    <Display at="3.25,1.5" span="4x1" flush label="Sample" value="A1" />
    <Dial at="7.5,1.75" span="2x2" flush knob="cylinder" cap="ochre" label="Level" defaultValue={60} />
    <Grille at="1,1.5" span="2x2.25" material="night" screws />
    <Print line="top" at="1,1" span="8.5x0.5" text="IN-0 Sampler" />
  </Case>
</Stage>`}>
        <Build upTo={upTo} />
      </Preview>
      <P>Pick a layer to see the instrument built up to it, from the back.</P>

      <H2 id="the-layers">The layers</H2>
      <P>From the back to the front, each layer sits on the one before it.</P>
      <Table head={["Layer", "Parts", "What it is"]} rows={[
        ["Stage", "Stage", "The surface under the instrument, such as a desk, a mat or a plain colour. It holds one or more cases side by side."],
        ["Case", "Case", "The body of the instrument, with its outline, frame and material. A case can't hold another case."],
        ["Bed", "Pocket", "The dark recess in the case where keys sit."],
        ["Parts", "Key, Dial, Fader, Display and the other controls and readouts", "What you press, turn, slide or read."],
        ["Fixtures", "Blank, Grille, Jack, Screw", "Hardware fixed to the case. It has a material, and it does nothing when pressed."],
        ["Print", "Print", "Ink on a surface, with no height, for names, labels and lines."],
      ]} />

      <H2 id="grid">The grid</H2>
      <P>A case is measured in <a href={href("glossary", "cell")}>cells</a>. A cell is one key wide, 72px at default density, and <code>--sk-u</code> sets it. Parts sit a 2px <a href={href("glossary", "seam")}>seam</a> apart, set by <code>--sk-seam</code>. So a part <code>c</code> cells wide measures <code>c × cell + (c − 1) × seam</code>. This keeps rows of mixed widths in line.</P>
      <P>Give a part <code>span</code> to size it, as columns by rows. Give it <code>at</code> to place it, as a column and a row counted from 1. A part without <code>at</code> takes the next free cell, left to right, then down. Turn on <code>grid</code> to see the cells while you lay out parts.</P>
      <Demo minH={300}>
        <SynthKit material="studio">
          <Case cols={5} rows={2} material="office" grid aria-label="A metronome">
            <Display at="1,1" span="3x1" label="Tempo" value="120" unit="bpm" />
            <Key at="1,2" span="2x1" legend="Tap" />
            <Key at="3,2" legend="−" />
            <Key at="4,2" legend="+" />
            <Dial at="5,2" label="Level" defaultValue={70} />
          </Case>
        </SynthKit>
      </Demo>
      <H3 id="quarter-cells">Quarter cells</H3>
      <P><code>span</code> takes quarter cells, such as <code>span="1.75x1"</code>, and <code>at</code> takes eighths, such as <code>at="2.25,1"</code> or <code>at="2.125,2"</code>. Eighths are for centring: a key three quarters wide sits centred under a one-cell knob at an eighth past the knob's column. On a case 2.25 rows tall, the last row starts at <code>at="1,2.25"</code>. To place parts from numbers, write <code>at</code> as a template literal, such as <code>{"at={`${col},${row}`}"}</code>.</P>
      <H3 id="sizes">Sizes</H3>
      <P>Parts are drawn and checked at 1, 2 and 4 cells, wide or tall, so use those sizes first. Each part's page lists the sizes it fits. A part given a span too small or too large for it warns once in the console and names the sizes it fits.</P>
      <H3 id="overlaps">Overlaps</H3>
      <P>Two parts placed with <code>at</code> on the same cells hide each other, and the Case warns in the console. Screw, Blank and Print are made to lie over other parts, so they don't, though a Print warns when its line crosses a part or a Blank hides it.</P>

      <H2 id="density">Density</H2>
      <P><a href={href("glossary", "density")}>Density</a> sets the size of a cell. Compact is 56px, default 72px and large 88px. Set it on a Case, or on <code>&lt;SynthKit&gt;</code> for the parts inside it. The whole instrument scales together. At compact, labels keep a minimum size of 10px.</P>
      <Demo minH={280}>
        <Case cols={2} rows={2} density="compact" aria-label="Compact">
          <Display at="1,1" span="2x1" label="Compact" value="56" unit="px" />
          <Key legend="1" />
          <Key legend="2" />
        </Case>
        <Case cols={2} rows={2} aria-label="Default">
          <Display at="1,1" span="2x1" label="Default" value="72" unit="px" />
          <Key legend="1" />
          <Key legend="2" />
        </Case>
        <Case cols={2} rows={2} density="large" aria-label="Large">
          <Display at="1,1" span="2x1" label="Large" value="88" unit="px" />
          <Key legend="1" />
          <Key legend="2" />
        </Case>
      </Demo>

      <H2 id="bed">The bed and groups</H2>
      <P>A Case with no Pocket has one dark <a href={href("glossary", "bed")}>bed</a> across its whole grid, the recess where keys sit. Place a <a href={href("case", "pocket")}>Pocket</a>, and the bed is only where pockets are; the case shows everywhere else. Pockets go straight inside the Case, not in a wrapper. Parts inside a Pocket flow from the Pocket's own corner, and <code>at</code> on them counts from there. To space a row of parts out evenly, give the Pocket <code>perRow</code>.</P>
      <P>Use pockets to group parts. Parts that belong together share a pocket and touch. Leave a quarter cell between groups, in each Pocket's <code>at</code>, so the case shows between them.</P>
      <Demo minH={300}>
        <SynthKit material="studio">
          <Case cols={4} rows={2.25} material="office" aria-label="A metronome in two groups">
            <Pocket at="1,1" span="4x1">
              <Display span="3x1" label="Tempo" value="120" unit="bpm" />
              <Dial label="Level" defaultValue={70} />
            </Pocket>
            <Pocket at="1,2.25" span="4x1">
              <Key span="2x1" legend="Tap" />
              <Key legend="−" />
              <Key legend="+" />
            </Pocket>
          </Case>
        </SynthKit>
      </Demo>

      <H2 id="inset-flush">Inset or flush</H2>
      <P>In the bed, keys, knobs, faders and switches stand on a body of their own. Give one <code>flush</code> to drop its body and set it straight on the surface under it. On bare case, outside the pockets, a part with a body needs <code>flush</code>, or the console warns. A Key with <code>frame</code> brings its own black frame, so it needs neither. For a case of only flush parts and print, set <code>bed="none"</code>.</P>
      <P>Below, keys 1 and 2 sit in the bed, and keys 3 and 4 are <a href={href("glossary", "flush")}>flush</a>. Flush parts and print take their ink from the surface under them, so their labels stay readable on the case and on the bed.</P>
      <Demo minH={260}>
        <Case cols={4.25} rows={1} aria-label="Inset and flush keys">
          <Pocket at="1,1" span="2x1">
            <Key legend="1" />
            <Key legend="2" />
          </Pocket>
          <Key at="3.25,1" flush legend="3" />
          <Key at="4.25,1" flush legend="4" />
        </Case>
      </Demo>

      <H2 id="fixtures-print">Fixtures and print</H2>
      <P>An empty cell shows the case. To fill a space, use a <a href={href("blank")}>Blank</a> panel or a <a href={href("grille")}>Grille</a>, and fix them with <a href={href("screw")}>Screws</a>. These are <a href={href("glossary", "fixture")}>fixtures</a>, hardware that does nothing. <a href={href("print")}>Print</a> puts a name, a label, a line or a titled box on the case. To print on a Blank, give the Print the Blank's material and write it after the Blank. Print lies under a Pocket, so a line drawn across one stops at its edge.</P>
      <Demo minH={300}>
        <Case cols={5.75} rows={2.5} material="studio" aria-label="A grille, a name and presets">
          <Grille at="1,1" span="2.5x2.5" shape="round" pattern="rings" flush />
          <Print at="3.75,1" span="3x1" size="name" text="IN-2" subtitle="Sampler" />
          <Print line="top" at="3.75,2" span="3x0.5" text="Presets" ticks />
          <Pocket at="3.75,2.5" span="3x1">
            <Key legend="1" />
            <Key legend="2" />
            <Key legend="3" />
          </Pocket>
        </Case>
      </Demo>

      <H2 id="setting">Setting it</H2>
      <P>Wrap the parts, a Case or a whole page in <code>&lt;SynthKit&gt;</code> to set defaults once for everything inside it. A prop set on a part still wins.</P>
      <Table head={["Prop", "Sets", "Explained on"]} rows={[
        [<code>material</code>, "The finish and colour together", <a href={href("materials", "setting")}>Materials, colour and light</a>],
        [<><code>finish</code>, <code>color</code></>, "One half of the surface", <a href={href("materials", "setting")}>Materials, colour and light</a>],
        [<code>density</code>, "The size of a cell", <a href={href("building", "density")}>Density</a>, ],
        [<code>sun</code>, "Where the light comes from", <a href={href("materials", "light")}>Materials, colour and light</a>],
        [<code>silent</code>, "No clicks from the parts", <a href={href("behaviour", "sound")}>Behaviour and accessibility</a>],
      ]} />
      <P>A Case keeps its own material, Alloy by default, and a Case given a material passes it to any part inside it that no <code>&lt;SynthKit&gt;</code> sets.</P>
    </>
  )
}
