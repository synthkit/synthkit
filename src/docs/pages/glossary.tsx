import * as React from "react"
import { PageHead, H2, P } from "@docs/page"
import { href } from "@docs/nav"

/* Words the docs use, each with one meaning. Hardware words follow what people who build and play instruments say.
   Each term has its own anchor, the term in lower case with spaces as hyphens (#landmark-colour): other pages link
   to it with href("glossary", slug). */
export const termSlug = (t: string) => t.toLowerCase().replace(/\s+/g, "-")

const TERMS: [string, string, string?][] = [
  ["Bed", "The area of a case where keys sit: a dark recess below the case's face, or with mat, a rubber plate. A case has one full bed, or pockets.", "building"],
  ["Block", "A ready-made group of parts to drop into an instrument, such as the Keypad. Install it whole, then change it.", "keypad"],
  ["Cap", "The part of a control you hold, such as a knob, or the cap of a fader or slide switch. Set its colour with cap."],
  ["Case", "The body of an instrument. It holds parts on its grid.", "case"],
  ["Cell", "The unit SynthKit measures in. One cell is one key wide, 72px at default density. Sizes write it as u, such as 2u.", "building"],
  ["Chiclet key", "A flat square keycap with rounded corners, in its own opening. It is a Key with profile=\"flat\".", "key"],
  ["Control change", "A MIDI message that sets one numbered setting, from 0 to 127. It is often written CC, as in CC 74.", "midi"],
  ["DAW", "The software you record and arrange music in. It is short for digital audio workstation."],
  ["Density", "The size of one cell. Compact is 56px, default 72px and large 88px.", "building"],
  ["Detent", "A click that a turned part snaps to as it turns.", "behaviour"],
  ["End stop", "A limit a turned part can't turn past. A Dial turns 270° between its two end stops.", "dial"],
  ["Finish", "The texture and sheen of a surface. It is matte, powder coat, bead-blast or brushed.", "materials"],
  ["Firmware", "The software built into a device. Open firmware lets you change it or replace it.", "plugins-and-hardware"],
  ["Fixture", "Hardware fixed to a case that does nothing, such as a grille or a screw.", "building"],
  ["Flush", "Set straight on the surface under it, with no body or well of its own.", "building"],
  ["Indicator", "The small light on a part. It lights when the part is on.", "state"],
  ["Kit", "A finished instrument made of parts and blocks, such as the IN-4 Synth. It shows how parts combine, and you can install it whole to take it apart.", "in-4"],
  ["Landmark colour", "A colour that helps you find a part. It is Ochre, Tangerine, Signal, Brick, Fern, Sky or Cobalt.", "materials"],
  ["Latching", "On until you press it again, like a Toggle."],
  ["Legend", "The text or icon printed on a key's cap."],
  ["Mat", "A bed drawn as a rubber plate the keys stand in, edged with a seam, in place of a recess. Set it with mat on the Case.", "case"],
  ["Material", "A named pair of a finish and a colour, such as Alloy, which is bead-blast in Silver.", "materials"],
  ["MIDI", "The language music gear uses to send notes and settings to other gear. A message is two or three bytes.", "midi"],
  ["Momentary", "On only while you hold it down, like a Key."],
  ["Needle meter", "A printed scale with a needle that swings across it to show a level. The Gauge is one.", "gauge"],
  ["Pocket", "One island of bed in a case. It holds the parts that sit in it.", "case"],
  ["Print", "Ink on a surface, with no height, such as a rule or a part's label.", "building"],
  ["Rotary switch", "A knob that clicks between a few named positions, with one always set. The Selector is one.", "selector"],
  ["Scale", "The printed marks round a Dial, or beside a Fader, that show where the value is."],
  ["Seam", "The gap between two parts, 2px by default.", "building"],
  ["Slide switch", "A small cap that slides between two or three set positions. The SlideSwitch is one.", "slide-switch"],
  ["Slide-rule dial", "A long window of printed scales, with a pointer that moves along it. The SlideRule is one.", "slide-rule"],
  ["Span", "How many cells a part takes, as columns by rows, such as 2x1. Parts are drawn for 1, 2 and 4 cells.", "building"],
  ["Stage", "The surface an instrument sits on, such as a desk, a mat or a plain colour.", "stage"],
  ["Sun", "The direction the light comes from. The shading and shadows on each part follow it.", "materials"],
  ["Thumbstick", "A small stick you push any way with your thumb. It springs back to the centre. The Stick is one.", "stick"],
  ["Thumbwheel", "A small wheel you turn by its edge, rolling options past a window. The Roller is one.", "roller"],
  ["Tone", "The colour an indicator lights in. It is active, ok, attention, alert, mode or plain.", "state"],
  ["Velocity", "How hard a pad is struck, from 0 to 1. A mouse or a key strikes at full velocity, 1.", "pad"],
  ["Well", "The shadowed hollow a part sits in. A pressed part goes down into it.", "behaviour"],
]

export function Glossary() {
  return (
    <>
      <PageHead title="Glossary" lede="The words these docs use, each with one meaning." />
      <H2 id="terms">Terms</H2>
      <dl className="m-0 grid gap-x-8 gap-y-4 sm:grid-cols-[180px_1fr]">
        {TERMS.map(([t, d, link]) => (
          <React.Fragment key={t}>
            <dt id={termSlug(t)} className="scroll-mt-24 font-semibold text-[var(--ink)]">{t}</dt>
            <dd className="m-0 text-[var(--body)] leading-relaxed">{d}{link && <> <a href={href(link)} className="whitespace-nowrap">More</a></>}</dd>
          </React.Fragment>
        ))}
      </dl>
      <P>Part names follow the hardware. A Key is momentary, and a Toggle is a latching key. A SlideSwitch is a slide switch. A Selector is a rotary switch, and a Roller is a thumbwheel.</P>
    </>
  )
}
