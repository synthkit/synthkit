import * as React from "react"
import { SynthKit } from "@/lib/synthkit"
import { Key, Toggle } from "@/components/synthkit/key"
import { SlideSwitch } from "@/components/synthkit/slide-switch"
import { Display } from "@/components/synthkit/display"
import { Case, Pocket } from "@/components/synthkit/case"
import { Dial } from "@/components/synthkit/dial"
import { RecordPlayer } from "@/components/synthkit/record-player"
import USAGE from "@docs/usage/record-player.tsx?raw"
import { ComponentPage } from "@docs/part-page"

/* A side lasts 40 seconds here, so you can watch the arm cross the record. */
const SIDE = 40
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`

function Deck() {
  const [playing, setPlaying] = React.useState(false)
  const [speed, setSpeed] = React.useState("33")
  const [t, setT] = React.useState<number | null>(null)
  React.useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setT((x) => { const n = (x ?? 0) + 0.25 * (speed === "45" ? 1.35 : 1); if (n >= SIDE) { setPlaying(false); return null } return n }), 250)
    return () => clearInterval(id)
  }, [playing, speed])
  const play = (on: boolean) => { if (on && t == null) setT(0); setPlaying(on) }
  return (
    <SynthKit density="compact">
      <Case cols={6} rows={3} aria-label="Turntable">
        <RecordPlayer playing={playing} onPlayingChange={play} speed={speed === "45" ? 45 : 33} progress={t == null ? undefined : t / SIDE} record="ochre" />
        <Display at="5,1" span="2x1" label={playing ? "Side A" : t == null ? "Ready" : "Paused"} value={mmss(t ?? 0)} status={[{ label: "Play", tone: "ok", on: playing }]} />
        <Toggle at="5,2" legend="play" tone="ok" pressed={playing} onPressedChange={play} />
        <SlideSwitch at="6,2" label="RPM" options={["33", "45"]} value={speed} onValueChange={setSpeed} />
        <Key at="5,3" span="2x1" legend="lift" onClick={() => { setPlaying(false); setT(null) }} />
      </Case>
    </SynthKit>
  )
}

export const RecordPlayerPage = () => ComponentPage({
  use: [
    "Use it as a showpiece on an instrument that plays, such as a sampler, a DJ deck or a groovebox.",
    "It shows what is playing, and plays no music of its own.",
    "For more control, put a Toggle beside it for play and a SlideSwitch for speed.",
  ],
  anatomy: [
    ["Plinth", "The base, in the part's material. A flush player has none."],
    ["Platter", "The machined disc the record sits on. Its knurled rim turns as the record plays."],
    ["Record", "Black vinyl with a coloured label. Press it to start or stop the player. At speed, the label's print smears into a ring."],
    ["Arm", "The tonearm, on a pivot at the top right. It tracks across the record, or sits on its rest."],
    ["Cover", "With `cover`, a fixed clear lid. It shows its edge, two hinges and a band of reflected light."],
    ["Label", "Printed in the bottom corner of the plinth."],
  ],
  spans: ["4x3", "4x3 or larger, in any proportion. The deck keeps its 4:3 shape, in the middle of the plinth."],
  title: "RecordPlayer", lede: "A RecordPlayer is a turntable. Press the record to start it, and its arm tracks across the record as the side plays.",
  install: "record-player",
  usage: { file: "deck.tsx", code: USAGE },
  main: { minH: 340, node: <Deck />, code: `<Case cols={6} rows={3} aria-label="Turntable">
  <RecordPlayer playing={playing} onPlayingChange={setPlaying} speed={speed} progress={elapsed / length} record="ochre" />
  <Display at="5,1" span="2x1" label="Side A" value={time} status={[{ label: "Play", tone: "ok", on: playing }]} />
  <Toggle at="5,2" legend="play" tone="ok" pressed={playing} onPressedChange={setPlaying} />
  <SlideSwitch at="6,2" label="RPM" options={["33", "45"]} value={speed} onValueChange={setSpeed} />
  <Key at="5,3" span="2x1" legend="lift" onClick={lift} />
</Case>` },
  examples: [
    { title: "Cover", text: "Use `cover` for a fixed lid over the deck, `clear` or `smoke` grey. It never opens, so you press the record through it. It can't be used with `overhang`.", node: <><RecordPlayer cover="clear" progress={0.4} />
<RecordPlayer cover="smoke" progress={0.4} />
<RecordPlayer cover="clear" material="night" record="ochre" /></>, compact: true },

    { title: "Size", text: "Use `span` for the size of the plinth; the deck fills it and keeps its shape. Use `material`, `finish` or `color` for the plinth.", node: <><RecordPlayer span="4x3" label="4x3" progress={0.5} />
<RecordPlayer span="4x4" material="night" record="ochre" label="4x4" progress={0.5} /></>, compact: true },
    { title: "Overhang", text: "Use `overhang` for a record a little wider than its plinth. Its edge hangs over the top, the bottom and the left, and the arm parks further out to follow it. It lies over the parts beside it, so leave it room.", node: <><RecordPlayer progress={0.4} />
<RecordPlayer overhang progress={0.4} />
<RecordPlayer overhang material="night" record="ochre" /></>, compact: true, wrap: (x) => <div className="flex gap-6 p-4">{x}</div> },
    { title: "Progress", text: "Use `progress` for where the arm is, from 0 at the record's edge to 1 at its label. Without it, the arm rests on the first groove while playing, and parks when stopped.", node: <><RecordPlayer label="Parked" />
<RecordPlayer progress={0} label="0" />
<RecordPlayer progress={1} label="1" /></>, compact: true },
    { title: "Record", text: "Use `record` for the colour of the record's label, from the palette. Use `bare` for a turntable with no record, showing the platter's mat, as on the last two; `mat` colours the mat (Carbon by default) and `arm` the tonearm's tube (Steel by default).", node: <><RecordPlayer record="brick" progress={0.3} />
<RecordPlayer record="cobalt" progress={0.3} />
<RecordPlayer bare />
<RecordPlayer bare mat="chalk" arm="chalk" /></>, compact: true },
    { title: "Playing", text: "With no props it runs itself: press the record to start it, and the arm moves to the first groove; press again, and the arm goes back to its rest. Use `defaultPlaying` to start it turning, or `playing` and `onPlayingChange` to control it yourself. Use `speed` for 33 or 45 turns a minute, the real speeds. Use `disabled` to lock it: pressing does nothing, and it keeps turning or stays stopped as it was.", node: <><RecordPlayer label="33" />
<RecordPlayer defaultPlaying speed={45} label="45" /></>, compact: true },
    { title: "Flush", text: "Use `flush` to drop the plinth, so the platter, arm and rest sit straight on the case. The case becomes the turntable, with other parts beside it as its controls.", node: <><SynthKit material="studio">
  <Case cols={6} rows={3} material="lathe" aria-label="Flush turntable">
    <RecordPlayer flush progress={0.3} record="chalk" />
    <Dial at="5,1" flush knob="cylinder" label="Pitch" />
    <Dial at="6,1" flush knob="cylinder" cap="brick" label="Level" />
    <Pocket at="5,2" span="2x1">
      <Toggle legend="play" tone="ok" />
      <SlideSwitch label="RPM" options={["33", "45"]} cap="carbon" />
    </Pocket>
    <Display at="5,3" span="2x1" flush label="Side A" value="0:42" />
  </Case>
</SynthKit></>, compact: true },

  ],
  part: "RecordPlayer",
  keys: [["Space · Enter", "Starts or stops the record."]],
  behaviour: [
    "Press the record to start or stop it. It clunks as it does.",
    "It turns at the real speed of 33⅓ or 45 turns a minute, set by `speed`. It spins up as it starts and runs down as it stops.",
    "It plays no music. The clunk is its only sound.",
  ],
  a11y: [
    "Read as a group named by its label. It says whether it is playing, at what speed and how far through the side.",
    "Inside the group, the record is a button named Play, pressed or not.",
    "With reduced motion, the record doesn't turn and the arm moves at once. While playing, the label shows its blur, held still.",
  ],
  related: ["disc-player", "toggle", "slide-switch"],
})
