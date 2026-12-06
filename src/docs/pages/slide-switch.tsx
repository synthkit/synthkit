import * as React from "react"
import { SlideSwitch } from "@/components/synthkit/slide-switch"
import { Case } from "@/components/synthkit/case"
import { Dial } from "@/components/synthkit/dial"
import USAGE from "@docs/usage/slide-switch.tsx?raw"
import { ComponentPage } from "@docs/part-page"

export const SlideSwitchPage = () => ComponentPage({
  use: [
    "Use it for a mode with two or three settings, such as low, mid and high.",
    "For on and off, use a Switch.",
  ],
  anatomy: [
    ["Body", "The square base, one cell."],
    ["Channel", "The short groove the cap slides along."],
    ["Cap", "The square cap that snaps from one position to the next."],
    ["Positions", "The names printed over the channel, or under it, or one `label` in their place."],
  ],
  spans: ["1x1", "1x1 only."],
  title: "SlideSwitch", lede: "A SlideSwitch is a slide switch with two or three named positions. Its square cap snaps from one position to the next with a clunk.",
  builtOn: "role=slider", install: "slide-switch",
  usage: { file: "range.tsx", code: USAGE },
  main: { minH: 240, node: <><SlideSwitch options={["Off", "On"]} defaultValue="On" />
<SlideSwitch options={["Lo", "Mid", "Hi"]} defaultValue="Mid" /></> },
  examples: [
    { title: "Label", text: "Use `label` to print one name over the channel, in place of the position names. Use `labelAt=\"bottom\"` to print the names, or the label, under it, on the same line as a Dial's label printed under its knob, so a row of both reads as one.", node: <><Case cols={4} rows={1} aria-label="Slide switches beside dials">
  <SlideSwitch at="1,1" label="Range" options={["Lo", "Mid", "Hi"]} defaultValue="Lo" />
  <Dial at="2,1" labelAt="bottom" label="Tune" />
  <SlideSwitch at="3,1" labelAt="bottom" options={["Lo", "Mid", "Hi"]} defaultValue="Mid" />
  <Dial at="4,1" labelAt="bottom" label="Level" />
</Case></> },
    { title: "Positions", text: "Use `options` for two or three positions. Their names print over the channel. With three, keep each name to three letters, such as Lo, Mid and Hi.", node: <><SlideSwitch options={["A", "B"]} />
<SlideSwitch options={["−", "0", "+"]} defaultValue="0" /></> },
    { title: "Cap", text: "Use `cap` for the cap's colour, from the palette. Without it, the cap is the colour of the `active` tone.", node: <><SlideSwitch />
<SlideSwitch cap="chalk" />
<SlideSwitch cap="cobalt" />
<SlideSwitch cap="carbon" /></> },
    { title: "Flush", text: "Use `flush` to drop the body, so the channel is cut straight into the case. It takes the case's material.", node: <><Case cols={2.25} rows={1} bed="none" material="alloy" aria-label="Flush slide switches">
  <SlideSwitch at="1,1" flush options={["Off", "On"]} />
  <SlideSwitch at="2.25,1" flush options={["Lo", "Hi"]} defaultValue="Hi" />
</Case></> },
    { title: "Disabled", text: "Use `disabled` to lock it.", node: <><SlideSwitch options={["Off", "On"]} defaultValue="On" disabled /></> },
  ],
  part: "SlideSwitch",
  keys: [
    ["← · →", "Moves one position."],
    ["Home · End", "Moves to the first or last position."],
    ["Space · Enter", "Moves to the next position, and from the last back to the first."],
  ],
  behaviour: [
    "It slides between 2 or 3 positions and snaps to each on the shared spring (stiffness 11000, damping 200).",
    "It clunks at each position.",
  ],
  a11y: [
    "Announced as a slider that names the current position.",
  ],
  related: ["switch", "selector", "segmented"],
})
