import * as React from "react"
import { type Tone } from "@/lib/synthkit"
import { Button } from "@/components/synthkit/button"
import USAGE from "@docs/usage/button.tsx?raw"
import { ComponentPage } from "@docs/part-page"

export const ButtonPage = () => ComponentPage({
  use: [
    "Use it for actions in a settings card or panel beside an instrument, such as save or export.",
    "For a control on the instrument itself, use a Key.",
  ],
  anatomy: [
    ["Well", "The dark hollow the body sits in. It shows as an even rim round the body."],
    ["Body", "The rounded label that moves down when pressed."],
    ["Label", "The text on the body."],
    ["Indicator", "A small light before the label, when the button has a `tone`."],
  ],
  spans: "flow",
  title: "Button", lede: "A Button is a rounded label that presses like a key. It is for actions beside an instrument, and acts on release, so you can slide off it to cancel.",
  install: "button",
  usage: { file: "save-preset.tsx", code: USAGE },
  main: { minH: 240, node: <><Button>Cancel</Button>
<Button material="night" tone="ok" active>Save</Button></> },
  examples: [
    { title: "Indicator", text: "Use `tone` to add an [indicator](glossary#indicator), a small light before the label. Use `active` to light it.", node: <><Button tone="ok" active>Connected</Button>
<Button tone="alert" active>Recording</Button>
<Button tone="ok">Connect</Button></> },
    { title: "Flush", text: "Use `flush` to drop the rim, so the body fills its [well](glossary#well), the hollow it sits in.", node: <><Button flush>Cancel</Button>
<Button flush material="night" tone="ok" active>Save</Button></> },
    { title: "Disabled", text: "Use `disabled` to lock it. Its label fades.", node: <><Button>Export</Button>
<Button disabled>Export</Button></> },
  ],
  part: "Button",
  keys: [
    ["Space · Enter", "Presses it while held. It acts on release."],
    ["Its shortcut", "Presses it, unless you are typing in a text field."],
  ],
  behaviour: [
    "It goes down 4.5% of a cell into its well. It springs back on the shared spring (stiffness 11000, damping 200).",
    "It acts on release. Slide off before you let go to cancel it.",
    "It clicks as it goes down, and a little higher as it comes back up.",
  ],
  a11y: [
    "Read as a button, named by its label.",
    "It acts on release, so sliding off before you let go cancels it (WCAG 2.5.2).",
    "The indicator is only visual, so put the state in the label too.",
  ],
  related: ["key", "toggle"],
})
