import * as React from "react"
import { Glyph } from "@/lib/glyphs"
import { type Tone } from "@/lib/synthkit"
import { Key, Toggle } from "@/components/synthkit/key"
import { Case, Pocket } from "@/components/synthkit/case"
import USAGE from "@docs/usage/key.tsx?raw"
import { ComponentPage } from "@docs/part-page"
import { useSynth } from "@/lib/sounds"

/* The lead demo plays: each key holds a chord on a synth voice from lib/sounds while it is down, so you hear what
   momentary means. The four chords share no note, so two held at once never cut each other short. */
const CHORDS = { C: [48, 64, 67], G: [55, 59, 62], Am: [57, 60, 76], F: [53, 69, 72] }
function ChordKeys() {
  const synth = useSynth({ attack: 6, release: 45, cutoff: 55, detune: 18 })
  const hold = (chord: keyof typeof CHORDS) => (down: boolean) => CHORDS[chord].forEach((midi) => (down ? synth.noteOn(midi) : synth.noteOff(midi)))
  return (
    <Case cols={5} rows={1} aria-label="Chord keys">
      <Key legend="C" shortcut="1" onPressedChange={hold("C")} />
      <Key profile="sculpt" legend="G" shortcut="2" onPressedChange={hold("G")} />
      <Key profile="dish" legend="Am" shortcut="3" onPressedChange={hold("Am")} />
      <Key frame span="2x1" legend="F" shortcut="4" onPressedChange={hold("F")} />
    </Case>
  )
}

export const KeyPage = () => ComponentPage({
  use: [
    "Use it for an action that happens once for each press, such as play, or a letter on a keyboard.",
    "A [momentary](glossary#momentary) key is on only while you hold it.",
    "For a setting that stays on until pressed again, use a Toggle.",
    "For an action in a settings panel beside the instrument, use a Button.",
  ],
  anatomy: [
    ["Well", "The shadowed hollow the key sits in and presses into."],
    ["Body", "The square base that moves down 4.5% of a cell when pressed, or half that with a rubber cap."],
    ["Cap", "The top you press. `profile` sets its shape: round, sculpt, dish, flat or rubber. With `frame`, it is a low rectangle in a black frame."],
    ["Legend", "The text or icon printed on the cap."],
    ["Indicator", "A small light above the legend, when the key has a `tone`, with a soft spill of its colour round it. It flashes as the key acts. On flat and rubber keys, `indicator` gives it another form: a window across the top of the cap, the whole cap, or a ring round it."],
    ["Shortcut", "The computer key that presses it, printed small in a corner of the cap."],
  ],
  spans: ["1x1", "1x1, 2x1, 4x1, 1x2 and 2x2. Small keys take 0.5x0.5, 1x0.5 and 2x0.5. Keyboard widths from 1.25 to 2.25, and 6.25 for a space bar, also work. A key is at least half a cell each way."],
  title: "Key", lede: "A Key is a momentary key. It acts as it goes down and springs back up when you let go. Its cap is round, sculpt, dish, flat or rubber, or sits in a frame.",
  install: "key",
  usage: { file: "tap-tempo.tsx", code: USAGE },
  main: { minH: 240, node: <ChordKeys />, code: `const CHORDS = { C: [48, 64, 67], G: [55, 59, 62], Am: [57, 60, 76], F: [53, 69, 72] }
const synth = useSynth({ attack: 6, release: 45, cutoff: 55, detune: 18 })
const hold = (chord) => (down) =>
  CHORDS[chord].forEach((midi) => (down ? synth.noteOn(midi) : synth.noteOff(midi)))

<Case cols={5} rows={1} aria-label="Chord keys">
  <Key legend="C" shortcut="1" onPressedChange={hold("C")} />
  <Key profile="sculpt" legend="G" shortcut="2" onPressedChange={hold("G")} />
  <Key profile="dish" legend="Am" shortcut="3" onPressedChange={hold("Am")} />
  <Key frame span="2x1" legend="F" shortcut="4" onPressedChange={hold("F")} />
</Case>` },
  play: "Hold a key to play its chord, and let go to end it. On your own keyboard, 1 to 4 hold the four keys. The caps are round, sculpt, dish and a frame key.",
  examples: [
    { title: "Profile", text: "Use `profile` to choose the cap's shape: `round`, `sculpt`, `dish`, `flat` or `rubber`. A round cap is a circle on a 1x1 key, and a rounded rectangle on a larger one. A flat cap is a [chiclet key](glossary#chiclet-key), a flat square that fills its cells. A rubber cap is a square of matte silicone, as on a [Pad](pad): it goes down half as far and lands with a soft knock.", node: <><Case cols={5} rows={1} aria-label="Key profiles">
  <Key profile="round" legend="A" />
  <Key profile="sculpt" legend="A" />
  <Key profile="dish" legend="A" />
  <Key profile="flat" legend={["A", "*"]} />
  <Key profile="rubber" legend="A" />
</Case></> },
    { title: "Frame", text: "Use `frame` for a low rectangular cap in a black frame. It suits word keys on a panel.", node: <><Case cols={4} rows={1} aria-label="Frame keys">
  <Key frame span="2x1" legend="CUE" />
  <Key frame span="2x1" legend="FX" material="night" />
</Case></> },
    { title: "Legend", text: "Use `legend` for text or an icon. One or two characters print large, three or more print smaller, and two items print one over the other as a shifted pair, such as ! over 1. Use `legendSize=\"word\"` to print a short legend at the word size, so FX matches the words beside it, or two words one over the other at that size, such as Play over Stop. For an icon, pass a [Glyph](glyphs) and name the key with `aria-label`. On a frame key, each legend prints at the word size.", node: <><Case cols={6} rows={1} aria-label="Legends">
  <Key legend="A" />
  <Key legend="esc" />
  <Key legend="FX" legendSize="word" />
  <Key legend={["!", "1"]} />
  <Key legend={["Play", "Stop"]} legendSize="word" />
  <Key legend={<Glyph name="play" />} aria-label="Play" />
</Case></> },
    { title: "Legend", text: "Use `legendAt` to move the legend to the `top` or the `corner` of the cap, and `legendColor` to print it in a palette colour, for example to mark a function.", node: <><Case cols={5} rows={1} aria-label="Legends">
  <Key legend="A" legendAt="center" />
  <Key legend="A" legendAt="top" />
  <Key legend="A" legendAt="corner" />
  <Key legend="Rec" legendColor="signal" />
  <Key cap="carbon" legend="Fx" legendColor="sky" />
</Case></> },
    { title: "Caption", text: "Use `caption` for a short line printed under the key, such as a second function. It takes the quarter cell below, in the ink of the surface there. In a [Pocket](glossary#pocket), make the pocket a quarter cell taller to hold it. Use `captionAt=\"top\"` to print it in the quarter cell over the key instead, and leave that row free.", node: <><Case cols={4.25} rows={1.25} aria-label="Captions">
  <Key at="1,1" flush legend="1" caption="Edit" />
  <Key at="2,1" flush legend="2" caption="Copy" />
  <Pocket at="3.25,1" span="2x1.25">
    <Key legend="A" caption="Bank" />
    <Key legend="B" caption="Loop" />
  </Pocket>
</Case></> },
    { title: "Size", text: "Use `span` to set the size, as columns by rows. A wide key gets a long cap, and its legend stays at its 1x1 size. Under one cell either way, a key's cap, legend and insets scale with its shorter side, down to half a cell: 0.5x0.5 for small round buttons, 1x0.5 for low panel keys.", node: <><Case cols={7.25} rows={2} aria-label="Key sizes">
  <Key at="1,1" span="1x2" legend="1x2" />
  <Key at="2,1" span="2x1" legend="2x1" />
  <Key at="2,2" legend="1x1" />
  <Key at="3,2" legend="1x1" />
  <Key at="4,1" span="2x2" legend="2x2" />
  <Key at="6.25,1" span="0.5x0.5" cap="fern" legend="" aria-label="On" />
  <Key at="6.75,1" span="0.5x0.5" cap="brick" legend="" aria-label="Off" />
  <Key at="6.25,1.5" span="1x0.5" frame legend="Shift" />
  <Key at="6.25,2" span="1x0.5" frame legend="Save" />
</Case></> },
    { title: "Reach", text: "Use `reach` to let a key's body fill the space beside it. For example, `{ right: 1 }` grows it one cell to the right. A round cap keeps its size and place, and other caps grow with the body. The key's cells stay put, so leave the space it reaches into free.", node: <><Case cols={5} rows={1} aria-label="Reaching keys">
  <Key at="1,1" cap="carbon" legend="B" reach={{ right: 1 }} />
  <Key at="3,1" profile="flat" legend="Enter" reach={{ right: 1 }} />
  <Key at="5,1" legend="C" />
</Case></> },
    { title: "Cap", text: "Use `cap` to colour the cap you press. On a round key, it prints a disc on the dome, ringed in the key's own colour. On other profiles it colours the whole cap. To colour a round key all over, use `color`.", node: <><Case cols={5} rows={1} aria-label="Cap colours">
  <Key cap="signal" legend="Rec" />
  <Key cap="cobalt" legend="Fx" />
  <Key profile="flat" cap="carbon" legend="1" />
  <Key color="brick" legend="÷" />
  <Key color="fern" legend="M+" />
</Case></> },
    { title: "Indicator", text: "Use `tone` to add an [indicator](glossary#indicator), a small light above the legend, which flashes as the key acts. On a flat or rubber key `indicator` sets its form, `pip` by default. `window` is a strip across the top of the cap. `cap` lights the whole cap from under it: evenly on a flat key, brightest over the middle on rubber. `ring` keeps the cap unlit and lights round its edge. `legend` lights the legend itself, printed in a clear ink: frosted when off, so the key still reads, and in the tone when on. It suits a small key with no room for a pip, and it needs a legend; `legendColor` does nothing with it. Use `lit` to keep it on, for state held elsewhere, such as a sound that is loaded. The light is the key's own, so it stays put whatever the sun.", node: <><Case cols={11} rows={1} aria-label="Indicators">
  <Key legend="rec" tone="alert" />
  <Key legend="play" tone="ok" />
  <Key legend="1" tone="mode" />
  <Key profile="flat" indicator="cap" legend="1" tone="active" lit />
  <Key profile="flat" indicator="ring" legend="2" tone="mode" lit />
  <Key profile="flat" indicator="window" legend="3" tone="ok" lit />
  <Key profile="rubber" indicator="cap" legend="4" tone="active" lit />
  <Key profile="rubber" indicator="ring" legend="5" tone="mode" lit />
  <Key profile="rubber" indicator="window" legend="6" tone="ok" lit />
  <Key profile="flat" indicator="legend" legend="Play" tone="ok" lit />
  <Key profile="flat" indicator="legend" legend="Rec" tone="alert" />
</Case></> },
    { title: "Shortcut", text: "Use `shortcut` to let a computer key press it from anywhere on the page. The key prints in a corner of the cap.", node: <><Case cols={2} rows={1} aria-label="Shortcuts">
  <Key legend="play" shortcut="Space" />
  <Key legend="rec" shortcut="R" />
</Case></> },
    { title: "Flush", text: "Use `flush` to set the key straight on the case, with no [bed](glossary#bed) round it. It takes the case's material. A round key shows only its dome, and a frame key drops its frame. Pressed, it drops into a hole the shape of its cap.", node: <><Case cols={4} rows={1} bed="none" material="alloy" aria-label="Flush keys">
  <Key flush legend="A" />
  <Key flush cap="brick" legend="●" />
  <Key flush profile="sculpt" legend="S" />
  <Key flush frame legend="CUE" />
</Case></> },
    { title: "Disabled", text: "Use `disabled` to lock the key. It stays at rest, its legend fades and its indicator goes dark.", node: <><Case cols={2} rows={1} aria-label="Disabled key">
  <Key legend="rec" tone="alert" />
  <Key legend="rec" tone="alert" disabled />
</Case></> },
  ],
  part: "Key",
  keys: [
    ["Space · Enter", "Presses it. It acts as it goes down."],
    ["Its shortcut", "Presses it, unless you are typing in a text field."],
  ],
  behaviour: [
    "It goes down 4.5% of a cell and springs back on the shared spring (stiffness 11000, damping 200).",
    "It acts as it goes down. On a touch screen it acts on release, so a scroll that starts on it doesn't press it.",
    "It clicks as it goes down, and a little higher as it comes back up.",
  ],
  a11y: [
    "Read as a button, named by its legend or by `aria-label`.",
    "A screen reader also reads its shortcut, from `aria-keyshortcuts`.",
  ],
  related: ["toggle", "button", "pad", "keyboard", "keypad", "pad-bank"],
})
