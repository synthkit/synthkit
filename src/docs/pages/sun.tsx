import * as React from "react"
import { SynthKit, SUNS, sunAngle, type Sun } from "@/lib/synthkit"
import { Key, Toggle } from "@/components/synthkit/key"
import { Dial } from "@/components/synthkit/dial"
import { Encoder } from "@/components/synthkit/encoder"
import { Case, Pocket } from "@/components/synthkit/case"
import { Stage } from "@/components/synthkit/stage"
import { Grille } from "@/components/synthkit/grille"
import { PageHead, H2, P, Preview, Props, Table } from "@docs/page"
import { href } from "@docs/nav"

const NAMES = Object.keys(SUNS) as (keyof typeof SUNS)[]
/* Each direction as an arrow pointing to where the sun is, laid out as a compass round the dial. */
const ARROW: Record<keyof typeof SUNS, [string, string]> = {
  "top-left": ["↖", "Top left"], top: ["↑", "Top"], "top-right": ["↗", "Top right"], left: ["←", "Left"], right: ["→", "Right"],
  "bottom-left": ["↙", "Bottom left"], bottom: ["↓", "Bottom"], "bottom-right": ["↘", "Bottom right"],
}
const nameOf = (deg: number) => NAMES.find((n) => SUNS[n] === deg)
/** Lit from below: the sun sits in the lower half, between right (90) and left (270). */
const below = (deg: number) => deg > 90 && deg < 270

const DEPTHS = [0.4, 1, 2]
/* The code for one Lit, written from the same values it is drawn with. */
const litCode = (sun: Sun, label: string, pad = "") => [
  `<Stage scene="concrete" sun="${sun}">`,
  `  <Case cols={2} rows={1} aria-label="${label}">`,
  `    <Key legend="A" />`,
  `    <Dial label="Gain" defaultValue={60} />`,
  `  </Case>`,
  `</Stage>`,
].map((l) => pad + l).join("\n")
function Lit({ sun, label }: { sun: Sun; label: string }) {
  return (
    <Stage scene="concrete" sun={sun}>
      <Case cols={2} rows={1} aria-label={label}><Key legend="A" /><Dial label="Gain" defaultValue={60} /></Case>
    </Stage>
  )
}

/* The sun: one light for everything. Where it is (--sk-sun) and how far its shadows reach (--sk-depth). */
export function Sunlight() {
  const [deg, setDeg] = React.useState<number>(SUNS["top-left"])
  const name = nameOf(deg)
  const arrow = (n: keyof typeof SUNS) => <Toggle key={n} legend={ARROW[n][0]} aria-label={ARROW[n][1]} pressed={name === n} onPressedChange={() => setDeg(SUNS[n])} />
  return (
    <>
      <PageHead title="Sunlight" lede="The sun is the one light on an instrument. It comes from one direction, and the highlights and shadows on each part follow it. Move the sun, and the whole instrument relights." />
      <Preview minH={360} bleed code={`<Stage scene="concrete" sun=${name ? `"${name}"` : `{${deg}}`}>
  <Case cols={5} rows={2} aria-label="Lit by the sun">
    <Grille at="1,1" span="2x2" material="night" screws />
    <Pocket at="3,1" span="3x2">
      <Toggle legend="on" tone="ok" defaultPressed />
      <Key legend="A" />
      <Key legend="B" material="night" />
      <Key span="2x1" legend="hold" />
      <Key legend="C" color="carbon" />
    </Pocket>
  </Case>
</Stage>`}>
        <Stage scene="concrete" sun={deg}>
          <Case cols={5} rows={2} aria-label="Lit by the sun">
            <Grille at="1,1" span="2x2" material="night" screws />
            <Pocket at="3,1" span="3x2">
              <Toggle legend="on" tone="ok" defaultPressed />
              <Key legend="A" />
              <Key legend="B" material="night" />
              <Key span="2x1" legend="hold" />
              <Key legend="C" color="carbon" />
            </Pocket>
          </Case>
          <SynthKit density="compact">
            <Case cols={3} rows={3} material="night" aria-label="Where the sun is">
              <Pocket at="1,1" span="3x3">
                {(["top-left", "top", "top-right", "left"] as const).map(arrow)}
                <Encoder label="Sun" cap="ochre" min={0} max={360} step={15} value={deg} onValueChange={setDeg} unit="°" />
                {(["right", "bottom-left", "bottom", "bottom-right"] as const).map(arrow)}
              </Pocket>
            </Case>
          </SynthKit>
        </Stage>
      </Preview>
      <P>The small dark case beside the instrument controls this page, so it isn't in the code. Press an arrow to put the sun on that side. Or turn the Sun knob, an Encoder, which turns all the way round. Its line points at the sun. {below(deg) ? <strong>At {deg}° the sun is below the parts, so raised keys start to look like dents.</strong> : "The light comes from above, where parts look best."}</P>

      <H2 id="where">Where the sun is</H2>
      <P>Give <code>sun</code> a direction by name. The name says where the light comes from.</P>
      <Table head={["sun", "Degrees", "Note"]} rows={NAMES.map((n) => [<code>"{n}"</code>, `${SUNS[n]}`, n === "top-left" ? "The default." : below(SUNS[n]) ? "From below." : ""])} />
      <P>For an angle between two names, give degrees, such as <code>{"sun={340}"}</code>. Degrees work like a compass on the screen. 0 is the top, 90 the right, 180 the bottom and 270 the left.</P>

      <H2 id="reads">What reads well</H2>
      <P>Keep the sun above the parts, at top left, top or top right. People expect light from above. Lit from above, a key looks raised, and its <a href={href("glossary", "well")}>well</a>, the hollow it sits in, looks sunk. Lit from below, the same shading looks the other way round. Use the lower directions only for a deliberate effect.</P>
      <Preview minH={220} code={[litCode("top-left", "Sun top left"), litCode("bottom-right", "Sun bottom right")].join("\n")}>
        <div className="grid w-full grid-cols-2 gap-3"><Lit sun="top-left" label="Sun top left" /><Lit sun="bottom-right" label="Sun bottom right" /></div>
      </Preview>

      <H2 id="shadows">How far shadows reach</H2>
      <P>The direction is half of the light. The other half is how far each shadow reaches, which <code>--sk-depth</code> sets. At 1, the default, a part casts a short shadow. Raise it for longer shadows, as from a lower sun. Lower it for a flatter look.</P>
      <Preview minH={220} code={DEPTHS.map((d) => `<div style={{ "--sk-depth": ${d} }}>\n${litCode("top-left", `Depth ${d}`, "  ")}\n</div>`).join("\n")}>
        <div className="grid w-full grid-cols-3 gap-3">
          {DEPTHS.map((d) => <div key={d} style={{ "--sk-depth": d } as React.CSSProperties}><Lit sun="top-left" label={`Depth ${d}`} /></div>)}
        </div>
      </Preview>

      <H2 id="follows">What follows it</H2>
      <P>The sun moves the shading across each body. It moves the lit rim on the sun's side and the shadow on the other side. It moves the wells that parts sit in, and the shadow a case casts on the stage. The shine on knobs and the lit wall inside each grille hole follow it too. Light and dark materials follow it in the same way.</P>
      <H2 id="stays">What stays put</H2>
      <P>Textures keep their direction. Brushed metal and walnut grain run left to right, whatever the angle. <a href={href("glossary", "print")}>Print</a>, the ink on a surface, has no height. So a printed rule or label takes only the shading of the surface under it.</P>

      <H2 id="setting">Setting it</H2>
      <P>Set the sun once, for a whole stage or a region of your page. Parts don't take a sun of their own. So the light on everything in view comes from one place.</P>
      <Props head={["Where", "Value", "Default", ""]} rows={[
        ["<Stage sun>", "name or degrees", "top-left", "The parts on the stage, and the stage's own shading."],
        ["<SynthKit sun>", "name or degrees", "top-left", "The parts inside it."],
        ["--sk-sun", "angle", "315deg", "The CSS variable the two props set. Read it in your own CSS."],
        ["--sk-depth", "number", "1", "How far shadows reach."],
      ]} />
    </>
  )
}
