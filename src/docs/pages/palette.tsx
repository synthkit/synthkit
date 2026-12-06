import * as React from "react"
import { SynthKit, FINISHES, COLORS, LIGHT_FROM, type Finish, type Color } from "@/lib/synthkit"
import { Key } from "@/components/synthkit/key"
import { PageHead, H2, P } from "@docs/page"
import { Swatch } from "@docs/pages/materials"
import { href } from "@docs/nav"

const FIN_KEYS = Object.keys(FINISHES) as Finish[]
const COL_KEYS = Object.keys(COLORS) as Color[]
const NEUTRALS = COL_KEYS.filter((k) => COLORS[k].neutral)
const LANDMARKS = COL_KEYS.filter((k) => !COLORS[k].neutral)

/* The palette as reference: each colour with its hex and lightness, and every finish in every colour. */
function Ramp({ keys }: { keys: Color[] }) {
  return (
    <div className="mx-ramp" style={{ gridTemplateColumns: `repeat(${keys.length}, 1fr)` }}>
      {keys.map((k) => (
        <div key={k} className="mx-ramp-cell">
          <Swatch finish="matte" color={k} className="mx-ramp-sw"><span className="mx-ramp-l">{Math.round(COLORS[k].l * 100)}</span></Swatch>
          <div className="mx-ramp-name">{COLORS[k].name}</div>
          <div className="mx-ramp-hex">{COLORS[k].hex}</div>
        </div>
      ))}
    </div>
  )
}

export function Palette() {
  return (
    <>
      <PageHead title="Palette" lede="The palette is the nineteen colours, with their hex values and lightness, and each finish in each colour. Materials and colour explains how to use them." />
      <H2 id="neutrals">Neutrals</H2>
      <P>Ten neutrals, light to dark. The number on each is its lightness. Colours at {Math.round(LIGHT_FROM * 100)} and above print in dark ink. Colours below {Math.round(LIGHT_FROM * 100)} print in light ink.</P>
      <Ramp keys={NEUTRALS} />
      <H2 id="landmarks">Deep and landmark colours</H2>
      <P>Umber and Navy, the deep colours, come first. Then come seven <a href={href("glossary", "landmark-colour")}>landmark colours</a>, warm to cool. Five landmarks sit well apart from the indicator tones, so a coloured key doesn't look lit. Tangerine and Signal are close to the active tone, as <a href={href("materials", "colours")}>Colours</a> explains.</P>
      <Ramp keys={LANDMARKS} />
      <H2 id="finish-colour">Finish × colour</H2>
      <P>Each finish in each colour, as a key under the same light.</P>
      <div className="mx-board">
        <SynthKit style={{ ["--sk-u" as any]: "40px" }}>
          <div className="mx-board-row mx-board-head" aria-hidden>
            <span />
            {COL_KEYS.map((x) => <span key={x} className="mx-board-col">{COLORS[x].name}</span>)}
          </div>
          {FIN_KEYS.map((k) => (
            <div key={k} className="mx-board-row">
              <span className="mx-board-name">{FINISHES[k].name}</span>
              <SynthKit finish={k} className="contents">
                {COL_KEYS.map((x) => <Key key={x} color={x} legend="" tabIndex={-1} aria-label={`${FINISHES[k].name}, ${COLORS[x].name}`} />)}
              </SynthKit>
            </div>
          ))}
        </SynthKit>
      </div>
    </>
  )
}
