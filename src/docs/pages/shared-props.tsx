import * as React from "react"
import { PageHead, H2, P, Props } from "@docs/page"
import { PART } from "@docs/part-page"

export function SharedProps() {
  return (
    <>
      <PageHead title="Shared props" lede="Shared props are the props each part takes as well as its own. Each part's page lists its own props and links here for these." />
      <H2 id="props">Props</H2>
      <Props rows={PART} />
      <P>Parts that sit in the page flow, such as Button, take no <code>span</code> or <code>at</code>. Each part's default <code>span</code> and the sizes it takes are under Sizes on its page.</P>
      <H2 id="order">Where a surface comes from</H2>
      <P>A part takes the first of these it finds.</P>
      <ol className="mx-steps">
        <li>Its own <code>material</code>, <code>finish</code> or <code>color</code>. Case, Display, Screw and Jack always have one, their default material, and a piano Keybed keeps Studio naturals.</li>
        <li>For print and flush parts in a Case, the surface they sit on. These are Print, and a flush Dial, Encoder, Selector, Fader, Display, Grille, RecordPlayer, DiscPlayer, Key, Toggle, Switch or SlideSwitch. The surface is the bed when they are written inside a Pocket, or in a Case with a full bed. Otherwise it is the case. The bed counts as Carbon, so print on it is light.</li>
        <li>The nearest <code>&lt;SynthKit&gt;</code>.</li>
        <li>Studio.</li>
      </ol>
      <Props head={["Part", "Default", "Finish", "Colour"]} rows={[
        ["Case", "alloy", "bead-blast", "Silver"],
        ["Display", "night", "matte", "Graphite"],
        ["Screw", "lathe", "brushed", "Steel"],
        ["Jack", "lathe", "brushed", "Steel"],
        ["Keybed, piano naturals", "studio", "matte", "Chalk"],
        ["Every other part", "studio", "matte", "Chalk"],
      ]} />
      <P>Case, Display, Screw, Jack and a piano Keybed's naturals carry their own material, so a <code>&lt;SynthKit&gt;</code> round them doesn't change them. Set <code>material</code> on them directly. Rubber, round and pill keys are keycaps, so they take the instrument's surface.</P>
    </>
  )
}
