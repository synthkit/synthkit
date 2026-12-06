/* Materials and colour. Every surface is a finish made in a colour; a material is a named pair.
   Order: try it (one instrument and three pickers), the six materials, then each half on its own (finishes, colours),
   accents, and how to set them. Hex values, the full finish × colour board and the surface order are reference:
   Palette and Shared props. */
import * as React from "react"
import {
  cn, SynthKit, MATERIALS, FINISHES, COLORS, shadeOf, LIGHT_FROM,
  type Material, type Finish, type Color,
} from "@/lib/synthkit"
import { Key, Toggle } from "@/components/synthkit/key"
import { Dial } from "@/components/synthkit/dial"
import { Selector } from "@/components/synthkit/selector"
import { SlideSwitch } from "@/components/synthkit/slide-switch"
import { Switch } from "@/components/synthkit/switch"
import { Fader } from "@/components/synthkit/fader"
import { PageHead, Demo, H2, H3, P, Preview, Props, MAT_KEYS } from "@docs/page"
import { Synth } from "@/components/synthkit/kits/synth"
import { PART } from "@docs/part-page"
import { href } from "@docs/nav"

const FIN_KEYS = Object.keys(FINISHES) as Finish[]
const COL_KEYS = Object.keys(COLORS) as Color[]

const MAT_NOTE: Record<Material, string> = {
  studio: "Dense matte plastic. The default for most parts.",
  office: "Warm matte plastic, a shade darker than Studio.",
  alloy: "Bead-blasted aluminium with a fine, even grain. The default for a Case.",
  lathe: "Brushed aluminium, for screws, knobs and trim. The default for a Screw.",
  field: "Deep grey bead-blasted aluminium.",
  night: "Dark matte plastic. The default for a Display's body.",
}
const FIN_NOTE: Record<Finish, string> = {
  matte: "Plastic with a soft, even highlight.",
  "powder-coat": "A sand-textured coat on metal. The light fades evenly across it.",
  "bead-blast": "Metal with a fine, even grain and a cool sheen.",
  brushed: "Metal grain that runs side to side and catches a long streak.",
}
const materialFor = (f: Finish, c: Color) => MAT_KEYS.find((k) => MATERIALS[k].finish === f && MATERIALS[k].color === c)

/** A flat sample of a surface: the body's sunlit gradient, sheen and grain, with nothing to press. */
export function Swatch({ finish, color, className, children }: { finish: Finish; color: Color; className?: string; children?: React.ReactNode }) {
  return (
    <span className={cn("sk mx-sw", className)} data-finish={finish} data-color={color} data-shade={shadeOf(color)} aria-hidden>
      <span className="mx-sw-face">{children}</span>
    </span>
  )
}

/** Arrow keys move along a row of radio swatches; `ok` skips the ones that can't be chosen. */
function useRing<T extends string>(keys: T[], value: T | undefined, set: (k: T) => void, ok: (k: T) => boolean = () => true) {
  return (e: React.KeyboardEvent<HTMLElement>) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0
    if (!d) return
    e.preventDefault()
    let i = value ? keys.indexOf(value) : -1
    for (let n = 0; n < keys.length; n++) { i = (i + d + keys.length) % keys.length; if (ok(keys[i])) break }
    set(keys[i])
    e.currentTarget.querySelectorAll<HTMLElement>("[role=radio]")[i]?.focus()
  }
}

function Pick({ label, value, children, onKeyDown }: { label: string; value: React.ReactNode; children: React.ReactNode; onKeyDown: React.KeyboardEventHandler<HTMLDivElement> }) {
  return (
    <div className="mx-pick">
      <div className="mx-pick-head"><span>{label}</span><span className="mx-pick-val">{value}</span></div>
      <div className="mx-pick-row" role="radiogroup" aria-label={label} onKeyDown={onKeyDown}>{children}</div>
    </div>
  )
}

/** Try it: the IN-4 Synth in any finish and colour, with the code for it. */
function Explorer() {
  const [f, setF] = React.useState<Finish>("bead-blast")
  const [c, setC] = React.useState<Color>("silver")
  const m = materialFor(f, c)
  const pickMaterial = (k: Material) => { setF(MATERIALS[k].finish); setC(MATERIALS[k].color) }
  const pickFinish = (k: Finish) => setF(k)
  const pickColor = (k: Color) => setC(k)
  /* a pair with no material name is named by its finish and colour */
  const name = m ? MATERIALS[m].name : `${FINISHES[f].name} ${COLORS[c].name}`
  const code = m ? `material="${m}"` : `finish="${f}" color="${c}"`
  return (
    <div className="mx">
      <div className="mx-stage">
        <SynthKit finish={f} color={c} density="compact"><Synth scene={null} finish={f} color={c} shortcuts={false} /></SynthKit>
      </div>
      <div className="mx-panel">
        <div className="mx-title">
          <div>
            <div className="mx-name">{name}</div>
            <div className="mx-sub">{m ? `${FINISHES[f].name} · ${COLORS[c].name} · ${MAT_NOTE[m]}` : "A finish and colour of your own"}</div>
          </div>
          <code className="mx-code">{code}</code>
        </div>
        <Pick label="Material" value={m ? MATERIALS[m].name : "Custom"} onKeyDown={useRing(MAT_KEYS, m, pickMaterial)}>
          {MAT_KEYS.map((k) => (
            <button key={k} type="button" role="radio" aria-checked={k === m} tabIndex={k === m || (!m && k === MAT_KEYS[0]) ? 0 : -1}
              className="mx-opt mx-opt-mat" onClick={() => pickMaterial(k)}>
              <Swatch finish={MATERIALS[k].finish} color={MATERIALS[k].color} />
              <span>{MATERIALS[k].name}</span>
            </button>
          ))}
        </Pick>
        <Pick label="Finish" value={FINISHES[f].name} onKeyDown={useRing(FIN_KEYS, f, pickFinish)}>
          {FIN_KEYS.map((k) => (
            <button key={k} type="button" role="radio" aria-checked={k === f} tabIndex={k === f ? 0 : -1} className="mx-opt mx-opt-fin" onClick={() => pickFinish(k)}>
              {FINISHES[k].name}
            </button>
          ))}
        </Pick>
        <Pick label="Colour" value={COLORS[c].name} onKeyDown={useRing(COL_KEYS, c, pickColor)}>
          {COL_KEYS.map((k) => (
            <button key={k} type="button" role="radio" aria-checked={k === c} tabIndex={k === c ? 0 : -1} aria-label={COLORS[k].name} title={COLORS[k].name}
              className="mx-opt mx-opt-col" onClick={() => pickColor(k)}>
              <Swatch finish={f} color={k} />
            </button>
          ))}
        </Pick>
      </div>
    </div>
  )
}

export function Materials() {
  return (
    <>
      <PageHead title="Materials and colour"
        lede="Each surface is a finish in a colour. The finish is its texture and sheen. A material is a named pair of the two, such as Alloy, which is bead-blast in Silver." />

      <Explorer />

      <H2 id="materials">Materials</H2>
      <P>There are six materials, listed light to dark, for the surfaces you'll use most. Set one with <code>material</code>. Each name says where it belongs.</P>
      <div className="mx-mats">
        {MAT_KEYS.map((k) => (
          <div key={k} className="mx-mat">
            <div className="mx-mat-parts">
              <SynthKit material={k} density="compact">
                <div className="flex"><Key legend="A" tabIndex={-1} /><Toggle legend="on" tone="active" defaultPressed tabIndex={-1} /><Dial label="" defaultValue={60} aria-label={`${MATERIALS[k].name} dial`} /></div>
              </SynthKit>
            </div>
            <div className="mx-mat-name">{MATERIALS[k].name}</div>
            <div className="mx-mat-spec">{FINISHES[MATERIALS[k].finish].name} · {COLORS[MATERIALS[k].color].name}</div>
            <p>{MAT_NOTE[k]}</p>
            <code>material="{k}"</code>
          </div>
        ))}
      </div>

      <H2 id="finishes">Finishes</H2>
      <P>There are four finishes, a plastic and three metals. A finish sets how much the <a href={href("glossary", "sun")}>sun</a> brightens one side and darkens the other. It also sets the grain you see up close. Each finish comes in each colour. Here each one is in Chalk and Carbon.</P>
      <div className="mx-fins">
        {FIN_KEYS.map((k) => {
          const lo: Color = "chalk", hi: Color = "carbon"
          return (
            <div key={k} className="mx-fin">
              <div className="mx-fin-sw">
                <SynthKit finish={k} style={{ ["--sk-u" as any]: "92px", ["--sk-radius" as any]: "12px" }}>
                  <Key color={lo} legend="" tabIndex={-1} aria-label={`${FINISHES[k].name}, ${COLORS[lo].name}`} />
                  <Key color={hi} legend="" tabIndex={-1} aria-label={`${FINISHES[k].name}, ${COLORS[hi].name}`} />
                </SynthKit>
                <div className="mx-fin-cols"><span>{COLORS[lo].name}</span><span>{COLORS[hi].name}</span></div>
              </div>
              <div className="mx-fin-name">{FINISHES[k].name}<span>{FINISHES[k].family}</span></div>
              <p>{FIN_NOTE[k]}</p>
              <code>finish="{k}"</code>
            </div>
          )
        })}
      </div>

      <H2 id="colours">Colours</H2>
      <P>There are nineteen colours. They run from the neutrals, light to dark, to the deep colours, then the landmarks, warm to cool. Ten are neutral, and most of an instrument is neutral. Umber and Navy are deep colours. Use them like the neutrals, for a body or a run of keys.</P>
      <P>Ochre, Tangerine, Signal, Brick, Fern, Sky and Cobalt are <a href={href("glossary", "landmark-colour")}>landmark colours</a>. A landmark colour marks one or two parts you need to find quickly. Ochre suits a play key or a space bar, and Fern suits power. Brick suits the one knob you find first, and Cobalt suits Enter. A coloured body doesn't mean a part is on. Only a lit indicator means on, as <a href={href("state")}>State and tone</a> explains.</P>
      <P>Tangerine and Signal are close to the active <a href={href("glossary", "tone")}>tone</a>, the orange of a lit indicator. Keep an orange cap away from an active indicator, or give that indicator another tone.</P>
      <div className="mx-ramp mx-ramp-all">
        {COL_KEYS.map((k) => (
          <div key={k} className="mx-ramp-cell">
            <Swatch finish="matte" color={k} className="mx-ramp-sw" />
            <div className="mx-ramp-name">{COLORS[k].name}</div>
            <div className="mx-ramp-hex">{COLORS[k].neutral ? "neutral" : COLORS[k].deep ? "deep" : "landmark"}</div>
          </div>
        ))}
      </div>
      <p className="mx-caption">Chalk to Pewter, Ochre, Tangerine, Signal and Sky print in dark ink. The rest print in light ink. <a href={href("palette")}>Palette</a> lists each colour's hex value and lightness.</p>
      <P>A colour's lightness also sets its print and its knobs. A light colour prints in dark ink, and its knobs have Carbon caps. A dark colour prints in light ink, and its knobs are bare metal. So a case moved from Putty to Umber changes its print and knobs too. Set <code>cap</code> on a knob to keep it the same on any colour.</P>

      <H2 id="accents">Accents</H2>
      <P>Colour a part's body with <code>color</code>. Colour only the part you hold with <code>cap</code>, such as a knob or the <a href={href("glossary", "cap")}>cap</a> of a fader. A cap takes any palette colour. It takes light and print the way a body in that colour would. So a Cobalt cap on a Chalk body looks like a blue knob on a white panel. Like a landmark colour, a cap marks a control you need to find. It doesn't change with the part's state.</P>
      <Demo minH={240}>
        <Dial cap="cobalt" label="Gain" defaultValue={60} />
        <Selector cap="brick" span="2x2" label="Mode" options={["A", "B", "C"]} defaultValue="B" />
        <SlideSwitch cap="fern" options={["Off", "On"]} defaultValue="On" aria-label="Fern slide" />
        <Switch cap="ochre" label="Power" defaultChecked />
        <Fader cap="carbon" orientation="horizontal" span="2x1" defaultValue={40} aria-label="Carbon fader" />
      </Demo>
      <P>Without <code>cap</code>, each part has its own default.</P>
      <Props head={["Part", "Type", "Default", ""]} rows={[
        ["Dial, Encoder, Selector", "Color", "carbon, or metal", "Carbon on a light body, bare metal on a dark one."],
        ["SlideSwitch, Switch", "Color", "the active colour", "The same colour as an active indicator."],
        ["Fader", "Color", "the fader's colour", "It matches the body."],
      ]} />

      <H3 id="which-prop">Which prop colours what</H3>
      <P>Five props take a colour. Each colours one thing.</P>
      <Props head={["Prop", "Colours", "Takes", "On"]} rows={[
        ["color", "The body", "A palette colour", "Every part with a surface"],
        ["cap", "The bit you grab", "A palette colour", "Dial, Encoder, Selector, SlideSwitch, Switch, Fader"],
        ["tone", "An indicator", "active, ok, attention, alert, mode", "Key, Toggle, Segmented, Button, Selector positions, Display, Lamp, Meter"],
        ["tint", "A screen", "white, amber", "Display"],
        ["scene", "The surface under the cases", "paper, concrete, walnut, felt, or a palette colour", "Stage"],
      ]} />

      <H2 id="using">Using finish and colour</H2>
      <P>Set <code>material</code> to change the finish and the colour together. Set <code>finish</code> or <code>color</code> to change only one of them. They change how a part looks, and never how it presses or sounds.</P>
      <Demo minH={160}>
        <Key material="alloy" legend="A" />
        <Key material="alloy" color="cobalt" legend="enter" />
        <Key finish="brushed" color="graphite" legend="C" />
        <SynthKit material="night">
          <Key legend="D" />
        </SynthKit>
      </Demo>
      <Props rows={PART.filter(([n]) => ["material", "finish", "color"].includes(n))} />
      <P>A part takes its own <code>material</code>, <code>finish</code> or <code>color</code> first. Next it takes the nearest <code>&lt;SynthKit&gt;</code>, and last Studio. Case, Display, Screw and Jack have a default material of their own, and so does a piano Keybed, which keeps Studio naturals. A <code>&lt;SynthKit&gt;</code> around them doesn't change them, so set <code>material</code> on them directly. Rubber, round and pill keys are keycaps, so they take the instrument's surface. <a href={href("shared-props", "order")}>Shared props</a> gives the full order, with print and flush parts. <a href={href("palette")}>Palette</a> shows each finish in each colour.</P>
    </>
  )
}
