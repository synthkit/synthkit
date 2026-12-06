import * as React from "react"
import { SynthKit } from "@/lib/synthkit"
import { Key, Toggle } from "@/components/synthkit/key"
import { Dial } from "@/components/synthkit/dial"
import { Button } from "@/components/synthkit/button"
import { Segmented } from "@/components/synthkit/segmented"
import { Demo, H2, Keys, P, PageHead, Table } from "@docs/page"
import { href } from "@docs/nav"

export function Behaviour() {
  return (
    <>
      <PageHead title="Behaviour and accessibility" lede="Each part does one of five things. You press it, turn it, slide it, read it or watch it light. Pressed parts share one spring and one travel, and a Pad goes half as far." />
      <Demo minH={240}>
        <Key legend="A" />
        <Key material="lathe" legend="B" />
        <Key color="carbon" legend="C" />
      </Demo>
      <H2 id="verbs">Five verbs</H2>
      <Table head={["Verb", "Parts", "What it does"]} rows={[
        ["Press", "Key, Toggle, Segmented, Keybed, Pad, Button, RecordPlayer, DiscPlayer", "Goes down into its well, the hollow it sits in, and springs back."],
        ["Turn", "Dial, Encoder, Selector, Roller, Wheel", "Turns through detents, the clicks it snaps to. It never presses."],
        ["Slide", "Fader, SlideSwitch, Switch, Ribbon, Stick", "Moves along a slot or channel, or across a gate."],
        ["Read", "Display, SlideRule", "Shows a value."],
        ["Light", "Lamp, Meter, and the indicator on any part", "Shows state as a lit lamp, lit pixels or a lit indicator."],
      ]} />
      <H2 id="press">Press</H2>
      <P>A pressed part goes down 4.5% of a cell and springs straight back. That distance is its travel. A Toggle that's on springs back too, and so does a chosen Segmented key. Their indicators show the state. All materials share one spring. When the system asks for reduced motion, parts move straight to their end state.</P>
      <H2 id="trigger">When it acts</H2>
      <P>Keys and Toggles act the moment they go down, like a hardware switch. Buttons act when you let go, so you can slide off to cancel. On a touch screen, parts act when you let go. So a scroll that starts on a key doesn't press it.</P>
      <H2 id="sound">Sound</H2>
      <P>Each sound is a short burst of filtered noise, made live with no samples. Turned parts tick at their detents. A Dial with a fine step groups its ticks to about one per 15° of turn. No part ticks more than once in 45 ms, so a fast turn doesn't become static.</P>
      <P>To turn sound off for a region, use <code>&lt;SynthKit silent&gt;</code>. For one part, use <code>silent</code>. For the whole page, set <code>synthkitSound.enabled = false</code>.</P>
      <H2 id="detents">Detents</H2>
      <P>A turned part snaps to its nearest <a href={href("glossary", "detent")}>detent</a>, a click in its turn. How hard it snaps is fixed for each part, so it isn't a prop. The Dial and the Encoder snap at 70%, for continuous values. The Selector snaps at 93%, for modes. The Roller clicks once per option.</P>
      <H2 id="disabled">Disabled</H2>
      <P>A disabled part is locked. It stays at rest and won't press, turn or slide. Its shortcut does nothing. Its print fades to 40%, and its indicator becomes an unlit socket. Its body dulls a little. It doesn't move as it locks or unlocks, so the change doesn't draw the eye. A case, stage or Segmented row that holds a disabled part stays live.</P>
      <Demo minH={200}>
        <Key legend="rec" tone="alert" />
        <Key legend="rec" tone="alert" disabled />
        <Toggle legend="mon" tone="ok" defaultPressed />
        <Toggle legend="mon" tone="ok" defaultPressed disabled />
        <Button>Export</Button>
        <Button disabled>Export</Button>
        <Dial label="Gain" />
        <Dial label="Gain" disabled />
      </Demo>
      <H2 id="accessibility">Accessibility</H2>
      <P>Each part is built on a native element or a Radix primitive. A screen reader announces it the way it announces that control. A Dial is a slider, a Toggle is a toggle button and a Selector is a group of radio buttons. Name each part with <code>label</code>, or with <code>aria-label</code> when nothing is printed. A Case with an <code>aria-label</code> names the whole instrument. A screen reader then announces its parts inside it. Each part's page says what a screen reader hears and which keys it takes.</P>
      <H2 id="focus">Focus</H2>
      <P>Focus shows as a 2px line in the active colour round the <a href={href("glossary", "well")}>well</a>. It shows only when you arrive by keyboard. A shortcut such as <code>shortcut="R"</code> works from anywhere on the page, even after you click a part. A text field keeps the keys you type. A focused control keeps the keys it uses itself, such as Space, Enter, Tab, Escape and the arrows.</P>
    </>
  )
}
