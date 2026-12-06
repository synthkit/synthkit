import * as React from "react"
import { type Material } from "@/lib/synthkit"
import { Key } from "@/components/synthkit/key"
import { Fader } from "@/components/synthkit/fader"
import { Dial } from "@/components/synthkit/dial"
import { Display } from "@/components/synthkit/display"
import { Case } from "@/components/synthkit/case"
import { Stage, SCENES, type Scene } from "@/components/synthkit/stage"
import USAGE from "@docs/usage/stage.tsx?raw"
import { ComponentPage } from "@docs/part-page"

const Pad = ({ material = "alloy" as Material, label = "Pad" }) => (
  <Case material={material} cols={2} rows={2} density="compact" aria-label={label}><Key legend="1" /><Key legend="2" /><Key legend="3" /><Key legend="4" /></Case>
)

export const StagePage = () => ComponentPage({
  use: [
    "Use it to show an instrument as an object on a desk, such as on a product page.",
    "It can hold two or more cases that belong together, such as a receiver and its speaker.",
    "In an app, leave it out, and the case sits on your page.",
  ],
  anatomy: [
    ["Surface", "The scene, a texture in a colour. Its texture is sized in pixels."],
    ["Shading", "A soft gradient across the surface, along the line of the [sun](glossary#sun)."],
    ["Shadows", "Cast by each case onto the surface, away from the sun."],
  ],
  spans: { note: "It fills the width of its container and grows to fit the cases on it. They sit side by side, centred, with a 32px gap and 48px of padding. They wrap when they run out of width." },
  title: "Stage", lede: "A Stage is the surface an instrument sits on, such as a desk or a mat. It holds one or more cases side by side, and each casts a shadow on it.",
  install: "stage",
  usage: { file: "product-shot.tsx", code: USAGE },
  main: { minH: 240, bleed: true, node: <><Stage scene="paper">
  <Case cols={2} rows={1} aria-label="Transport">
    <Key legend="play" tone="ok" />
    <Key legend="stop" />
  </Case>
  <Case material="night" cols={1} rows={1} aria-label="Volume">
    <Dial label="Vol" defaultValue={60} />
  </Case>
</Stage></> },
  examples: [
    { title: "Scene", text: "Use `scene` for the surface: `paper`, `concrete`, `walnut` or `felt`, from light to dark. Give it a palette colour instead for a plain matte surface, as on the last two.", bleed: true, node: <><Stage scene="paper"><Case cols={1} rows={1} aria-label="Paper"><Key legend="A" /></Case></Stage>
<Stage scene="concrete"><Case cols={1} rows={1} aria-label="Concrete"><Key legend="B" /></Case></Stage>
<Stage scene="walnut"><Case cols={1} rows={1} aria-label="Walnut"><Key legend="C" /></Case></Stage>
<Stage scene="felt"><Case cols={1} rows={1} aria-label="Felt"><Key legend="D" /></Case></Stage>
<Stage scene="putty"><Case cols={1} rows={1} aria-label="Putty"><Key legend="E" /></Case></Stage>
<Stage scene="cobalt"><Case cols={1} rows={1} aria-label="Cobalt"><Key legend="F" /></Case></Stage></>, wrap: (x) => <div className="grid w-full grid-cols-2 gap-3">{x}</div> },
    { title: "Sun", text: "Use `sun` for where the light comes from, by name or in degrees. The shading and shadows move with it, and the grain stays put.", bleed: true, node: <><Stage scene="walnut" sun="top-left"><Case cols={1} rows={1} aria-label="Top left"><Key legend="A" /></Case></Stage>
<Stage scene="walnut" sun="bottom-right"><Case cols={1} rows={1} aria-label="Bottom right"><Key legend="B" /></Case></Stage></>, wrap: (x) => <div className="grid w-full grid-cols-2 gap-3">{x}</div> },
  ],
  part: "Stage",
  behaviour: "It has no moving part and makes no sound.",
  a11y: [
    "A plain surface with no role. The cases on it carry their own names.",
    "It never takes focus.",
  ],
  related: ["case", "print"],
})
