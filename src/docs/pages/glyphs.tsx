import * as React from "react"
import { SynthKit } from "@/lib/synthkit"
import { Glyph, GLYPH_NAMES } from "@/lib/glyphs"
import { Key } from "@/components/synthkit/key"
import { PageHead, H2, P, Code } from "@docs/page"

/* Reference: every glyph, printed on a key, with its name. */
export function Glyphs() {
  return (
    <>
      <PageHead title="Glyphs" lede={`Glyphs are SynthKit's ${GLYPH_NAMES.length} icons for key legends and lcd status lights. They cover transport, arrows and the other marks a music machine needs. Each one prints on a cap in the ink round it.`} />
      <H2 id="all">All glyphs</H2>
      <P>Each one on a key, with the name you write.</P>
      <SynthKit className="mx-glyphs" style={{ ["--sk-u" as any]: "56px" }}>
        {GLYPH_NAMES.map((n) => (
          <div key={n} className="mx-glyph">
            <Key legend={<Glyph name={n} />} aria-label={n} tabIndex={-1} />
            <code>{n}</code>
          </div>
        ))}
      </SynthKit>
      <H2 id="use">Using a glyph</H2>
      <P>On a key, pass a Glyph as the legend. Name the key with <code>aria-label</code>, because a screen reader doesn't read the glyph. On an lcd Display, give a status the glyph's name as <code>icon</code>.</P>
      <Code>{`import { Glyph } from "@/lib/glyphs"

<Key legend={<Glyph name="play" />} aria-label="Play" />
<Display face="lcd" status={[{ label: "Recording", icon: "record", on: true }]} />`}</Code>
      <P>A legend takes any element, so an icon from another set works on a key too. Glyphs are drawn to match the parts.</P>
    </>
  )
}
