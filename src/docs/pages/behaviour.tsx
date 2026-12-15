import * as React from "react"
import { Key, Toggle } from "@/components/synthkit/key"
import { Dial } from "@/components/synthkit/dial"
import { Button } from "@/components/synthkit/button"
import { Demo, H2, P, PageHead, Table } from "@docs/page"
import { href } from "@docs/nav"

export function Behaviour() {
  return (
    <>
      <PageHead title="Behaviour and accessibility" lede="Each part does one of five things. You press it, turn it, slide it, read it or watch it light. Pressed parts share one spring and one travel." />
      <Demo minH={240}>
        <Key legend="A" />
        <Key material="lathe" legend="B" />
        <Key color="carbon" legend="C" />
      </Demo>
      <H2 id="verbs">Five verbs</H2>
      <Table head={["Verb", "Parts", "What it does"]} rows={[
        ["Press", "Key, Toggle, Segmented, Keybed, Pad, Button", "Goes down into its well, the hollow it sits in, and springs back."],
        ["Turn", "Dial, Encoder, Selector, Roller, Wheel", "Turns, and never presses. All but the Wheel snap to detents."],
        ["Slide", "Fader, SlideSwitch, Switch, Ribbon, Stick", "Moves along a slot or channel, or across a gate."],
        ["Read", "Display, Gauge, SlideRule", "Shows a value."],
        ["Light", "Lamp, Meter, and the indicator on any part", "Shows state as a lit lamp, lit pixels or a lit indicator."],
      ]} />
      <P>A RecordPlayer or DiscPlayer starts and stops when you press its record or disc, which has no travel, and shows where it is. Fixtures, print, the Case and the Stage do nothing (<a href={href("building")}>Building an instrument</a>).</P>
      <H2 id="press">Press</H2>
      <P>A pressed part goes down 4.5% of a cell and springs straight back. That distance is its travel. A Pad, and a Key, Toggle or Keybed with the rubber profile, goes half as far. A Toggle that's on springs back too, and so does a chosen Segmented key: their indicators show the state. Every part shares one spring, except the Selector, which settles with a quicker one. When the system asks for reduced motion, parts move straight to their end state.</P>
      <H2 id="trigger">When it acts</H2>
      <P>Keys, Toggles, Segmented keys and the keys of a Keybed act the moment they go down, like a hardware switch. Buttons and the players act when you let go, so you can slide off a Button to cancel. On a touch screen, a Key's <code>onClick</code>, a Toggle and a Segmented choice wait until you let go, so a scroll that starts on one doesn't trigger it. <code>onPressedChange</code> reports the touch as your finger lands. A Pad and a Keybed play as your finger lands and take the touch, so a scroll never starts on them: on a phone, scroll beside them.</P>
      <H2 id="sound">Sound</H2>
      <P>Each sound is a short burst of filtered noise, made live with no samples. A Dial, Encoder or Roller ticks at each detent, and a Selector clunks into each position. A Dial with a fine step groups its ticks to about one per 15° of turn. A Fader ratchets as it moves, at most once every 45 ms, and a sprung Wheel ticks once as it settles. A Ribbon and a Stick are silent.</P>
      <P>To turn the parts' sound off for a region, use <code>&lt;SynthKit silent&gt;</code>. For one part, use <code>silent</code>. For the whole page, set <code>synthkitSound.enabled = false</code>, imported from <code>@/lib/synthkit</code>. None of these silences the synth voices and drums of <a href={href("basics")}>Audio basics</a>, which play only when your code calls them.</P>
      <H2 id="detents">Detents</H2>
      <P>A turned part snaps to its nearest <a href={href("glossary", "detent")}>detent</a>, a click in its turn. How hard it snaps is fixed for each part, so it isn't a prop. The Dial and the Encoder snap at 70%, for continuous values. The Selector snaps at 93%, for modes. The Roller snaps at 82% as you drag it, and clicks once per option. The Wheel has no detents.</P>
      <H2 id="disabled">Disabled</H2>
      <P>A disabled part is locked. It stays at rest and won't press, turn or slide. Its shortcut does nothing. Its print fades to 40%, and its indicator becomes an unlit socket. Its body dulls a little. It doesn't move as it locks or unlocks, so the change doesn't draw the eye. A case, stage or Segmented row that holds a disabled part stays live, and a Segmented row can disable one option alone. A disabled player keeps turning, or stays stopped, as it was.</P>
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
      <P>Each part is a native element, a Radix primitive, or an element with the ARIA role of the control it draws, so a screen reader announces it as that control. A Dial is a slider, an Encoder a spin button, a Toggle a toggle button and a Selector a group of radio buttons. A part is named by what it prints: its <code>label</code>, a Key's, Toggle's or Pad's <code>legend</code>, or a Button's text. With nothing printed, name it with <code>aria-label</code>. A Case with an <code>aria-label</code> names the whole instrument, and a screen reader announces its parts inside it. Each part's page says what a screen reader hears and which keys it takes.</P>
      <H2 id="focus">Focus</H2>
      <P>Focus shows as a 2px line in the active colour, just inside the edge of the <a href={href("glossary", "well")}>well</a>; on a Switch and a SlideSwitch it is 1.5px, and on a flush knob it rings the knob. It shows only when you arrive by keyboard. Shortcuts, which work without focus, are in <a href={href("wiring", "shortcuts")}>Wiring it up</a>.</P>
    </>
  )
}
