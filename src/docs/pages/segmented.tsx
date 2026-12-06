import * as React from "react"
import { SynthKit } from "@/lib/synthkit"
import { Pip, type Tone } from "@/lib/synthkit"
import { Segmented } from "@/components/synthkit/segmented"
import { Keys } from "@docs/page"
import { Case, Pocket } from "@/components/synthkit/case"
import USAGE from "@docs/usage/segmented.tsx?raw"
import { ComponentPage } from "@docs/part-page"

export const SegmentedPage = () => ComponentPage({
  use: [
    "Use it to choose one of two to six options in view, such as a bank or a mode.",
    "For more options than fit in a row, use a Roller.",
  ],
  anatomy: [
    ["Row", "The keys side by side, sharing the width equally."],
    ["Key", "One for each option. Each springs back when pressed."],
    ["Indicator", "A small light, lit on the chosen key only. See [indicator](glossary#indicator)."],
  ],
  spans: ["one cell per option", "One cell or more across for each option, shared equally, and one cell tall."],
  title: "Segmented", lede: "Segmented is a row of keys where one is chosen. Each key springs back like any key, and the chosen one keeps its indicator lit.",
  install: "segmented",
  usage: { file: "bank.tsx", code: USAGE },
  main: { minH: 240, node: <><Case cols={4} rows={1} aria-label="Bank">
  <Segmented options={["A", "B", "C", "D"]} defaultValue="B" aria-label="Bank" />
</Case></> },
  examples: [
    { title: "Frame", text: "Use `frame` for low rectangular caps, each in a black frame.", node: <><Case cols={3} rows={1} aria-label="Mode">
  <Segmented frame options={["Cue", "FX", "Loop"]} defaultValue="FX" aria-label="Mode" />
</Case></> },
    { title: "Options", text: "Use `options` for two to six choices. Each gets one cell.", node: <><Case cols={6} rows={2.25} aria-label="Power and track">
  <Pocket at="1,1" span="2x1"><Segmented options={["Off", "On"]} defaultValue="On" aria-label="Power" /></Pocket>
  <Pocket at="1,2.25" span="6x1"><Segmented options={["1", "2", "3", "4", "5", "6"]} defaultValue="3" aria-label="Track" /></Pocket>
</Case></>, compact: true },
    { title: "Tone", text: "Give an option its own `tone`, and it lights in that colour when chosen.", node: <><Case cols={3} rows={1} aria-label="Mode">
  <Segmented options={[{ value: "eco", tone: "ok" }, { value: "sport", tone: "attention" }, { value: "race", tone: "alert" }]} defaultValue="sport" aria-label="Mode" />
</Case></> },
    { title: "Disabled", text: "Use `disabled` to lock the whole row. Give one option `disabled` to lock only that key.", node: <><Case cols={3} rows={2} aria-label="Locked modes">
  <Segmented at="1,1" options={["Cue", "FX", "Loop"]} defaultValue="FX" aria-label="Mode" disabled />
  <Segmented at="1,2" options={["Cue", "FX", { value: "Loop", disabled: true }]} defaultValue="FX" aria-label="Mode" />
</Case></> },
  ],
  part: "Segmented",
  keys: [
    ["← · →", "Moves between keys."],
    ["Space · Enter", "Chooses the focused key."],
  ],
  behaviour: [
    "Each key goes down 4.5% of a cell and springs fully back, the chosen one too. The chosen key's indicator shows the choice.",
    "It chooses a key as the key goes down. On a touch screen it acts on release, so a scroll that starts on it doesn't press it.",
    "Each key clicks as it goes down, and a little higher as it comes back up.",
  ],
  a11y: [
    "Read as a radio group. Each key is a radio named by its option, and the chosen one is checked.",
    "The arrow keys move between the keys, and Tab leaves the group.",
  ],
  related: ["roller", "selector", "toggle"],
})
