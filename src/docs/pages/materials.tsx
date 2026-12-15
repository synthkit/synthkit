/* Materials, colour and light. Every surface is a finish made in a colour, lit by one sun; a material is a named pair.
   Order: try it (one instrument, with a finish, a colour and a sun picker), each half of a surface on its own
   (finishes, colours), the six named pairs (materials), accents, the light, and how to set them. Hex values, the full
   finish × colour board and the surface order are reference: Palette and Shared props. */
import * as React from "react"
import {
  cn, SynthKit, MATERIALS, FINISHES, COLORS, SUNS, shadeOf,
  type Material, type Finish, type Color,
} from "@/lib/synthkit"
import { Key, Toggle } from "@/components/synthkit/key"
import { Dial } from "@/components/synthkit/dial"
import { Selector } from "@/components/synthkit/selector"
import { SlideSwitch } from "@/components/synthkit/slide-switch"
import { Switch } from "@/components/synthkit/switch"
import { Fader } from "@/components/synthkit/fader"
import { Case } from "@/components/synthkit/case"
import { Stage } from "@/components/synthkit/stage"
import { PageHead, Demo, H2, H3, P, Preview, Props, Table, MAT_KEYS } from "@docs/page"
import { Synth } from "@/components/synthkit/kits/synth"
import { href } from "@docs/nav"

const FIN_KEYS = Object.keys(FINISHES) as Finish[]
const COL_KEYS = Object.keys(COLORS) as Color[]

const MAT_NOTE: Record<Material, string> = {
  studio: "Dense matte plastic. The default for most parts.",
  office: "Warm matte plastic, a shade darker than Studio.",
  alloy: "Bead-blasted aluminium with a fine, even grain. The default for a Case.",
  lathe: "Brushed aluminium, for screws, knobs and trim. The default for a Screw and a Jack.",
  field: "Deep grey bead-blasted aluminium.",
  night: "Dark matte plastic. The default for a Display's body.",
}
const FIN_NOTE: Record<Finish, string> = {
  matte: "Plastic with a soft, even highlight.",
  "powder-coat": "A sand-textured coat on metal. The light fades evenly across it.",
  "bead-blast": "Metal with a fine, even grain and a cool sheen.",
  brushed: "Metal grain that runs side to side and catches a long streak.",
}
type SunName = keyof typeof SUNS
const SUN_KEYS = Object.keys(SUNS) as SunName[]
/* each direction as an arrow pointing to where the sun is, in compass order from the top */
const ARROW: Record<SunName, [string, string]> = {
  top: ["↑", "Top"], "top-right": ["↗", "Top right"], right: ["→", "Right"], "bottom-right": ["↘", "Bottom right"],
  bottom: ["↓", "Bottom"], "bottom-left": ["↙", "Bottom left"], left: ["←", "Left"], "top-left": ["↖", "Top left"],
}
const SUN_ORDER = Object.keys(ARROW) as SunName[]
/** Lit from below: the sun sits in the lower half, between right (90) and left (270). */
const below = (n: SunName) => SUNS[n] > 90 && SUNS[n] < 270
const DEPTHS = [0.4, 1, 2]
/* The code for one Lit, written from the same values it is drawn with. */
const litCode = (sun: SunName, label: string, pad = "") => [
  `<Stage scene="concrete" sun="${sun}">`,
  `  <Case cols={2} rows={1} aria-label="${label}">`,
  `    <Key legend="A" />`,
  `    <Dial label="Gain" defaultValue={60} />`,
  `  </Case>`,
  `</Stage>`,
].map((l) => pad + l).join("\n")
function Lit({ sun, label }: { sun: SunName; label: string }) {
  return (
    <Stage scene="concrete" sun={sun}>
      <Case cols={2} rows={1} aria-label={label}><Key legend="A" /><Dial label="Gain" defaultValue={60} /></Case>
    </Stage>
  )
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

/** Try it: the IN-4 Synth in any finish and colour, lit from any side, with the code for it. A pair that makes a
    material is named by it. */
function Explorer() {
  const [f, setF] = React.useState<Finish>("bead-blast")
  const [c, setC] = React.useState<Color>("silver")
  const [sun, setSun] = React.useState<SunName>("top-left")
  const m = materialFor(f, c)
  const pickFinish = (k: Finish) => setF(k)
  const pickColor = (k: Color) => setC(k)
  /* a pair with no material name is named by its finish and colour */
  const name = m ? MATERIALS[m].name : `${FINISHES[f].name} ${COLORS[c].name}`
  const code = (m ? `material="${m}"` : `finish="${f}" color="${c}"`) + (sun === "top-left" ? "" : ` sun="${sun}"`)
  return (
    <div className="mx">
      <div className="mx-stage">
        <SynthKit finish={f} color={c} sun={sun} density="compact"><Synth scene={null} finish={f} color={c} shortcuts={false} /></SynthKit>
      </div>
      <div className="mx-panel">
        <div className="mx-title">
          <div>
            <div className="mx-name">{name}</div>
            <div className="mx-sub">{m ? `${FINISHES[f].name} · ${COLORS[c].name} · ${MAT_NOTE[m]}` : "A finish and colour of your own"}</div>
          </div>
          <code className="mx-code">{code}</code>
        </div>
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
        <Pick label="Sun" value={ARROW[sun][1]} onKeyDown={useRing(SUN_ORDER, sun, setSun)}>
          {SUN_ORDER.map((k) => (
            <button key={k} type="button" role="radio" aria-checked={k === sun} tabIndex={k === sun ? 0 : -1} aria-label={ARROW[k][1]} title={ARROW[k][1]}
              className="mx-opt mx-opt-fin mx-opt-sun" onClick={() => setSun(k)}>
              {ARROW[k][0]}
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
      <PageHead title="Materials, colour and light"
        lede="Each surface is a finish in a colour, lit by one sun. The finish is its texture and sheen. A material is a named pair of the two, such as Alloy, which is bead-blast in Silver." />

      <Explorer />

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
      <P>There are {COL_KEYS.length} colours. They run from the neutrals, light to dark, to the deep colours, then the landmarks, warm to cool. Ten are neutral, and most of an instrument is neutral. Umber and Navy are deep colours. Use them like the neutrals, for a body or a run of keys.</P>
      <P>Ochre, Tangerine, Signal, Brick, Fern, Sky and Cobalt are <a href={href("glossary", "landmark-colour")}>landmark colours</a>. A landmark colour marks one or two parts you need to find quickly. Ochre suits a play key or a space bar, and Fern suits power. Brick suits the one knob you find first, and Cobalt suits Enter. A coloured body doesn't mean a part is on. Only a lit indicator means on (<a href={href("state", "body")}>State and tone</a>).</P>
      <P>Tangerine and Signal are close to the active <a href={href("glossary", "tone")}>tone</a>, the orange of a lit indicator. Keep an orange cap away from an active indicator, or give that indicator another tone.</P>
      <P>Chalk to Pewter, Ochre, Tangerine, Signal and Sky print in dark ink, and the rest in light ink. <a href={href("palette")}>Palette</a> shows every colour in every finish, with its hex value.</P>
      <P>A colour's lightness also sets its print and its knobs. A light colour prints in dark ink, and its knobs have Carbon caps. A dark colour prints in light ink, and its knobs are bare metal. So a case moved from Putty to Umber changes its print and knobs too. Set <code>cap</code> on a knob to keep it the same on any colour.</P>

      <H2 id="materials">Materials</H2>
      <P>Six pairs of a finish and a colour have names. They are the surfaces you'll use most, listed light to dark, and each name says where it belongs. Set one with <code>material</code>. A material is only a name: <code>material="alloy"</code> and <code>finish="bead-blast" color="silver"</code> are the same surface.</P>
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

      <H2 id="accents">Accents</H2>
      <P>Colour a part's body with <code>color</code>. Colour only the part you hold with <code>cap</code>, such as a knob or the <a href={href("glossary", "cap")}>cap</a> of a fader. A cap takes any palette colour. It takes light and print the way a body in that colour would. So a Cobalt cap on a Chalk body looks like a blue knob on a white panel. Like a landmark colour, a cap marks a control you need to find. It doesn't change with the part's state.</P>
      <Demo minH={240}>
        <Dial cap="cobalt" label="Gain" defaultValue={60} />
        <Selector cap="brick" span="2x2" label="Mode" options={["A", "B", "C"]} defaultValue="B" />
        <SlideSwitch cap="fern" options={["Off", "On"]} defaultValue="On" aria-label="Fern slide" />
        <Switch cap="ochre" label="Power" defaultChecked />
        <Fader cap="carbon" orientation="horizontal" span="2x1" defaultValue={40} aria-label="Carbon fader" />
      </Demo>
      <P>Without <code>cap</code>, each part has its own default, given in its props table.</P>
      <H3 id="which-prop">Which prop colours what</H3>
      <P>Each prop colours one thing. The first six take a palette colour; tone, tint and scene take names of their own.</P>
      <Table head={["Prop", "Colours", "Takes", "On"]} rows={[
        [<code>color</code>, "The body", "A palette colour", "Every part with a surface"],
        [<code>cap</code>, "The bit you grab", "A palette colour", "Dial, Encoder, Selector, Key, Toggle, Switch, SlideSwitch, Fader, Wheel, Stick"],
        [<code>pointerColor</code>, "The pointer", "A palette colour", "Dial, Encoder, Gauge, SlideRule"],
        [<code>legendColor</code>, "The legend", "A palette colour", "Key, Toggle"],
        [<code>bedColor</code>, "The bed", "A palette colour", "Case, Keybed"],
        [<code>ink</code>, "Print", "A palette colour", "Print"],
        [<code>tone</code>, "A light", "active, ok, attention, alert, mode, plain", <>Key, Toggle, Segmented, Button, Pad, Keybed, Ribbon, Display, Lamp, Meter, and each option of a Selector (<a href={href("state")}>State and tone</a>)</>],
        [<code>tint</code>, "A screen", <>A tint its face allows (<a href={href("display")}>Display</a>)</>, "Display"],
        [<code>scene</code>, "The surface under the cases", "paper, concrete, walnut, felt, or a palette colour", "Stage"],
      ]} />

      <H2 id="light">Light</H2>
      <P>One <a href={href("glossary", "sun")}>sun</a> lights every part in view. It moves the shading across each body, the lit rim on its side and the shadow on the other, the wells parts sit in, the shine on knobs and the shadow a case casts on the stage. Textures keep their direction, and <a href={href("glossary", "print")}>print</a> has no height, so it takes only the shading of the surface under it.</P>
      <P>Keep the sun above the parts, at top left, top or top right. Lit from above, a key looks raised and its <a href={href("glossary", "well")}>well</a> looks sunk. Lit from below, the same shading reads the other way round.</P>
      <Preview minH={220} code={[litCode("top-left", "Sun top left"), litCode("bottom-right", "Sun bottom right")].join("\n")}>
        <div className="grid w-full grid-cols-2 gap-3"><Lit sun="top-left" label="Sun top left" /><Lit sun="bottom-right" label="Sun bottom right" /></div>
      </Preview>
      <H3 id="shadows">Shadow length</H3>
      <P><code>--sk-depth</code> sets how far each shadow reaches. At 1, the default, a part casts a short shadow. Raise it for longer shadows, as from a lower sun, or lower it for a flatter look.</P>
      <Preview minH={220} code={DEPTHS.map((d) => `<div style={{ "--sk-depth": ${d} } as React.CSSProperties}>\n${litCode("top-left", `Depth ${d}`, "  ")}\n</div>`).join("\n")}>
        <div className="grid w-full grid-cols-3 gap-3">
          {DEPTHS.map((d) => <div key={d} style={{ "--sk-depth": d } as React.CSSProperties}><Lit sun="top-left" label={`Depth ${d}`} /></div>)}
        </div>
      </Preview>

      <H2 id="setting">Setting it</H2>
      <P>Set <code>material</code> to change the finish and the colour together. Set <code>finish</code> or <code>color</code> to change only one of them. Both change how a part looks, and never how it presses or sounds: <code>material="alloy" color="cobalt"</code> is bead-blast in Cobalt.</P>
      <P>A part takes its own <code>material</code>, <code>finish</code> or <code>color</code> first, then the nearest <code>&lt;SynthKit&gt;</code>, then the Case it sits in when that Case is given one, then Studio. Print and flush parts take the surface under them. A Case, Display, Screw, Jack and piano Keybed keep a material of their own. <a href={href("shared-props", "order")}>Shared props</a> gives the full order.</P>
      <P>Set the sun once, on a <code>&lt;Stage&gt;</code> or a <code>&lt;SynthKit&gt;</code>, so everything in view is lit from one side. A part takes no sun of its own.</P>
      <Table head={["sun", "Degrees", "Note"]} rows={SUN_KEYS.map((n) => [<code>"{n}"</code>, `${SUNS[n]}`, n === "top-left" ? "The default." : below(n) ? "From below." : ""])} />
      <P>For an angle between two names, give degrees, such as <code>{"sun={340}"}</code>: 0 is the top, 90 the right. Both props set <code>--sk-sun</code>, which your own CSS can read.</P>
    </>
  )
}
