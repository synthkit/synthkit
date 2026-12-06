import * as React from "react"
import { Switch } from "@/components/synthkit/switch"
import { Case } from "@/components/synthkit/case"
import { Dial } from "@/components/synthkit/dial"
import USAGE from "@docs/usage/switch.tsx?raw"
import { ComponentPage } from "@docs/part-page"

export const SwitchPage = () => ComponentPage({
  use: [
    "Use it for power, or any setting that is on or off.",
    "For a latching key with an indicator, use a Toggle.",
  ],
  anatomy: [
    ["Body", "The square base, one cell."],
    ["Channel", "The pill-shaped groove the cap slides in. It fills with colour when the switch is on."],
    ["Cap", "The round cap that slides from off to on."],
    ["Label", "Printed over the switch, or under it."],
  ],
  spans: ["1x1", "1x1 only."],
  title: "Switch", lede: "A Switch is an on/off switch. Its round cap slides along a channel, and the channel fills with colour when it is on.",
  builtOn: "Radix Switch", install: "switch",
  usage: { file: "power.tsx", code: USAGE },
  main: { minH: 240, node: <><Switch label="Power" defaultChecked />
<Switch label="Sync" /></> },
  examples: [
    { title: "Label", text: "Use `label` to print a name above the switch, or `labelAt=\"bottom\"` under it. Over or under, it sits on the same line as a Dial's label printed there, so a row of both reads as one. In a settings row, where the row's text names it, use `aria-label` instead.", node: <><Case cols={3} rows={2} aria-label="Switches between dials, labelled over and under">
  <Dial at="1,1" labelAt="top" label="Tune" />
  <Switch at="2,1" label="Sync" defaultChecked />
  <Dial at="3,1" labelAt="top" label="Level" />
  <Dial at="1,2" labelAt="bottom" label="Rate" />
  <Switch at="2,2" labelAt="bottom" label="Hold" />
  <Dial at="3,2" labelAt="bottom" label="Depth" />
</Case></> },
    { title: "Cap", text: "Use `cap` for the cap's colour, from the palette. Without it, the cap is the colour of the `active` tone.", node: <><Switch aria-label="Default" defaultChecked />
<Switch cap="chalk" aria-label="Chalk" defaultChecked />
<Switch cap="carbon" aria-label="Carbon" defaultChecked />
<Switch cap="fern" aria-label="Fern" defaultChecked /></> },
    { title: "Flush", text: "Use `flush` to drop the body, so the channel is cut straight into the case. It takes the case's material.", node: <><Case cols={2} rows={1} bed="none" material="alloy" aria-label="Flush switches">
  <Switch flush label="Power" />
  <Switch flush label="Sync" defaultChecked />
</Case></> },
    { title: "Disabled", text: "Use `disabled` to lock it.", node: <><Switch label="Sync" defaultChecked disabled /></> },
  ],
  part: "Switch",
  keys: [["Space · Enter", "Turns it on or off."]],
  behaviour: [
    "Its cap slides from off to on along its channel, on the shared spring (stiffness 11000, damping 200).",
    "It clicks as it turns on, and a little higher as it turns off.",
  ],
  a11y: [
    "Read as a switch, named by its label, with its state, on or off.",
  ],
  related: ["toggle", "slide-switch"],
})
