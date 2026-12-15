import * as React from "react"
import { PageHead, H2, P } from "@docs/page"
import { href, ALL, labelOf } from "@docs/nav"

/* Words the docs use, each with one meaning. A term earns its place when other pages use it and a reader might not
   know it: pages link to a term the first time they use it, with href("glossary", slug), and this page is where the
   word is explained once. Each term has its own anchor, the term in lower case with spaces as hyphens
   (#landmark-colour); renaming a term breaks those links. The third field is the page that shows it in use. */
export const termSlug = (t: string) => t.toLowerCase().replace(/\s+/g, "-")

type Term = [term: string, text: string, page?: string]

const HARDWARE: Term[] = [
  ["Aftertouch", "Pressure on a key or pad while it is held, after the strike. The Pad reports it on devices that sense pressure.", "pad"],
  ["Cap", "The part of a control you hold or press: a knob, a keycap, or the cap of a fader or slide switch."],
  ["Chiclet key", "A flat square keycap with rounded corners, in its own opening: a Key with profile=\"flat\".", "key"],
  ["Detent", "A click a turned part snaps to as it turns. A Dial or Encoder clicks lightly, a Selector firmly.", "behaviour"],
  ["End stop", "A limit a turned part can't turn past. A Dial turns 270° between its two end stops; an Encoder has none.", "dial"],
  ["Latching", "On until you press it again. A Toggle is a latching key.", "toggle"],
  ["Legend", "The text or icon printed on a key's cap.", "key"],
  ["Momentary", "On only while you hold it down. A Key is momentary.", "key"],
  ["Needle meter", "A printed scale with a needle that swings across it to show a level. The Gauge is one.", "gauge"],
  ["Rotary switch", "A knob that clicks between a few named positions, with one always set. The Selector is one.", "selector"],
  ["Scale", "The printed marks round a Dial, or beside a Fader, that show where the value is.", "dial"],
  ["Slide switch", "A small cap that slides between two or three set positions. The SlideSwitch is one.", "slide-switch"],
  ["Slide-rule dial", "A long window of printed scales with a pointer that moves along it. The SlideRule is one.", "slide-rule"],
  ["Spring", "What brings a part back. A pressed part always springs back up; a Wheel, Ribbon or Stick, or a Fader with spring, returns to its centre when let go.", "behaviour"],
  ["Thumbstick", "A small stick you push any way with your thumb. It springs back to the centre. The Stick is one.", "stick"],
  ["Thumbwheel", "A small wheel you turn by its edge, rolling options past a window. The Roller is one.", "roller"],
  ["Travel", "How far a part goes down when pressed. Every part shares one travel; rubber keys and the Pad go half as far.", "behaviour"],
  ["Well", "The shadowed hollow a part sits in. A pressed part goes down into it.", "behaviour"],
]

const SYNTHKIT: Term[] = [
  ["Bed", "The area of a case where keys sit: a dark recess below the case's face, or with mat, a rubber plate. A case has one full bed, or pockets.", "case"],
  ["Block", "A ready-made group of parts to drop into an instrument, such as the Keypad. Install it whole, then change it.", "keypad"],
  ["Case", "The body of an instrument. It holds parts on its grid.", "case"],
  ["Cell", "The unit SynthKit measures in: one key wide, 72px at default density. Sizes write it as u, such as 2u.", "building"],
  ["Density", "The size of one cell: compact is 56px, default 72px and large 88px.", "building"],
  ["Finish", "The texture and sheen of a surface: matte, powder coat, bead-blast or brushed. It never sets the colour.", "materials"],
  ["Fixture", "Hardware fixed to a case that does nothing, such as a grille or a screw.", "building"],
  ["Flush", "Set straight on the surface under it, with no bed or well of its own.", "building"],
  ["Indicator", "The small light on a part. It lights when the part is on, in its tone.", "state"],
  ["Kit", "A finished instrument made of parts and blocks, such as the IN-4 Synth: a worked example to install whole and change.", "in-4"],
  ["Landmark colour", "A bright colour that helps you find a part: Ochre, Tangerine, Signal, Brick, Fern, Sky or Cobalt. Keep it to one or two parts.", "materials"],
  ["Mat", "A bed drawn as a rubber plate the keys stand in, edged with a seam, in place of a recess. Set it with mat on the Case.", "case"],
  ["Material", "A named pair of a finish and a colour, such as Alloy, which is bead-blast in Silver.", "materials"],
  ["Pocket", "One island of bed in a case. It holds the parts written inside it.", "case"],
  ["Print", "Ink on a surface, with no height, such as a rule or a part's label.", "print"],
  ["Profile", "The shape of a keycap: round, sculpt, dish, flat or rubber.", "key"],
  ["Scene", "One of the views a Display draws for you, such as Levels, Tuner or Scope, in place of your own values.", "display"],
  ["Seam", "The gap between two parts that touch, 2px by default.", "building"],
  ["Shortcut", "A computer key that presses a part, shown on its cap. It is ignored while you type in a field.", "wiring"],
  ["Span", "How many cells a part takes, as columns by rows, such as 2x1.", "building"],
  ["Stage", "The surface an instrument sits on, such as a desk, a mat or a plain colour.", "stage"],
  ["Sun", "The direction the light comes from. The shading and shadows on every part follow it; lights and screens don't.", "materials"],
  ["Tone", "The colour an indicator lights in: active, ok, attention, alert, mode or plain.", "state"],
]

const AUDIO: Term[] = [
  ["Control change", "A MIDI message that sets one numbered setting, from 0 to 127. It is often written CC, as in CC 74.", "midi"],
  ["DAW", "The software you record and arrange music in, short for digital audio workstation.", "plugins-and-hardware"],
  ["Firmware", "The software built into a device. Open firmware lets you change or replace it.", "plugins-and-hardware"],
  ["MIDI", "The language music gear uses to send notes and settings to other gear.", "midi"],
  ["Velocity", "How hard a pad is struck, from 0 to 1. A mouse or a computer key strikes at full velocity.", "pad"],
]

const titleOf = (id: string) => { const p = ALL.find((q) => q.id === id); return p ? labelOf(p) : id }

function Terms({ terms }: { terms: Term[] }) {
  return (
    <dl className="m-0 grid gap-x-8 gap-y-4 sm:grid-cols-[180px_1fr]">
      {terms.map(([t, d, page]) => (
        <React.Fragment key={t}>
          <dt id={termSlug(t)} className="scroll-mt-24 font-semibold text-[var(--ink)]">{t}</dt>
          <dd className="m-0 text-[var(--body)] leading-relaxed">{d}{page && <> <a href={href(page)} className="whitespace-nowrap">{titleOf(page)}</a></>}</dd>
        </React.Fragment>
      ))}
    </dl>
  )
}

export function Glossary() {
  return (
    <>
      <PageHead title="Glossary" lede="The words these docs use, each with one meaning. Pages link here the first time they use one." />
      <H2 id="hardware">Hardware</H2>
      <P>Words from the gear itself. Part names follow them.</P>
      <Terms terms={HARDWARE} />
      <H2 id="building">Building</H2>
      <P>How SynthKit lays out and draws an instrument.</P>
      <Terms terms={SYNTHKIT} />
      <H2 id="audio">Audio</H2>
      <P>Words from making the sound and connecting to other gear.</P>
      <Terms terms={AUDIO} />
    </>
  )
}
