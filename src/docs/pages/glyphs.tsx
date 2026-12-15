import * as React from "react"
import { SynthKit } from "@/lib/synthkit"
import { Glyph, GLYPH_NAMES } from "@/lib/glyphs"
import { Key } from "@/components/synthkit/key"
import { PageHead, H2, P, Code } from "@docs/page"

/* Reference: every glyph, printed on a key, with its name. */
export function Glyphs() {
  return (
    <>
      <PageHead title="Glyphs" lede="A glyph is a small icon for a key or a screen, such as play, record or an arrow. It prints in the same ink as the text round it." />
      <H2 id="all">All glyphs</H2>
      <SynthKit className="mx-glyphs" style={{ ["--sk-u" as any]: "56px" }}>
        {GLYPH_NAMES.map((n) => (
          <div key={n} className="mx-glyph">
            <Key legend={<Glyph name={n} />} aria-label={n} tabIndex={-1} />
            <code>{n}</code>
          </div>
        ))}
      </SynthKit>
      <H2 id="use">Using a glyph</H2>
      <P>On a key, pass a Glyph as the legend. Name the key with <code>aria-label</code>, because a screen reader doesn't read the glyph. On a Display with <code>face="lcd"</code>, give a status light the glyph's name as <code>icon</code>.</P>
      <Code>{`import { Glyph } from "@/lib/glyphs"

<Key legend={<Glyph name="play" />} aria-label="Play" />
<Display face="lcd" status={[{ label: "Recording", icon: "record", on: true }]} />`}</Code>
      <P>A legend takes any element, so an icon from another set works too.</P>
    </>
  )
}
