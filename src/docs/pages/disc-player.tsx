import * as React from "react"
import { SynthKit } from "@/lib/synthkit"
import { Key, Toggle } from "@/components/synthkit/key"
import { Dial } from "@/components/synthkit/dial"
import { Display } from "@/components/synthkit/display"
import { Case, Pocket } from "@/components/synthkit/case"
import { DiscPlayer } from "@/components/synthkit/disc-player"
import USAGE from "@docs/usage/disc-player.tsx?raw"
import { ComponentPage } from "@docs/part-page"

const TRACKS = 9
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`

function Deck() {
  const [playing, setPlaying] = React.useState(false)
  const [track, setTrack] = React.useState(1)
  const [t, setT] = React.useState(0)
  React.useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setT((x) => x + 1), 1000)
    return () => clearInterval(id)
  }, [playing])
  const skip = (d: number) => { setTrack((n) => ((n - 1 + d + TRACKS) % TRACKS) + 1); setT(0) }
  return (
    <SynthKit density="compact">
      <Case cols={5} rows={3} aria-label="Disc player">
        <DiscPlayer playing={playing} onPlayingChange={setPlaying} />
        <Display at="4,1" span="2x1" label={`Track ${track}`} value={mmss(t)} status={[{ label: "Play", tone: "ok", on: playing }]} />
        <Toggle at="4,2" span="2x1" legend="play" tone="ok" pressed={playing} onPressedChange={setPlaying} />
        <Key at="4,3" legend="◂◂" aria-label="Previous track" onClick={() => skip(-1)} />
        <Key at="5,3" legend="▸▸" aria-label="Next track" onClick={() => skip(1)} />
      </Case>
    </SynthKit>
  )
}

export const DiscPlayerPage = () => ComponentPage({
  use: [
    "Use it as a showpiece on an instrument that plays, such as a jukebox, a sampler or a stereo.",
    "It shows that something is playing, and plays no music of its own.",
    "For a turntable whose arm shows how far through a side you are, use a RecordPlayer.",
  ],
  anatomy: [
    ["Plinth", "The base, in the part's material. A flush player has none."],
    ["Tray", "The round recess the disc lies in, dark like the bed."],
    ["Scoops", "A shallow dish in the plinth on each side of the tray, for a finger to lift the disc."],
    ["Disc", "A bare mirror by default, which splits light into colours. With `disc`, it is printed in a colour, with a mirror band at its rim and round its centre. Press it to start or stop the player."],
    ["Clamp", "The knurled puck over the hub. It turns with the disc, and its teeth blur at speed."],
    ["Cover", "With `cover`, a window over the disc in a frame. A strip crosses it from the hub and carries the label. An indicator at the centre lights while it plays."],
    ["Label", "Printed in the bottom corner of the plinth."],
  ],
  spans: ["3x3", "2x2 or larger, in any proportion. The deck stays square, in the middle of the plinth."],
  title: "DiscPlayer", lede: "A DiscPlayer is a top-loading disc player. A mirror disc lies in a dark tray, and pressing it spins it up to 360 turns a minute.",
  install: "disc-player",
  usage: { file: "jukebox.tsx", code: USAGE },
  main: { minH: 340, node: <Deck />, code: `<Case cols={5} rows={3} aria-label="Disc player">
  <DiscPlayer playing={playing} onPlayingChange={setPlaying} />
  <Display at="4,1" span="2x1" label="Track 1" value={time} status={[{ label: "Play", tone: "ok", on: playing }]} />
  <Toggle at="4,2" span="2x1" legend="play" tone="ok" pressed={playing} onPressedChange={setPlaying} />
  <Key at="4,3" legend="◂◂" aria-label="Previous track" onClick={previous} />
  <Key at="5,3" legend="▸▸" aria-label="Next track" onClick={next} />
</Case>` },
  examples: [
    { title: "Cover", text: "Use `cover` to enclose the disc under a `clear` or `smoke` window. It never opens, so you press the disc through it. It can't be used with `overhang`.", node: <><DiscPlayer cover="clear" label="IN-7" />
<DiscPlayer cover="smoke" label="Disc" />
<DiscPlayer cover="clear" material="alloy" disc="ochre" />
<DiscPlayer cover="smoke" material="night" /></>, compact: true },
    { title: "Size", text: "Use `span` for the size of the plinth; the deck stays square. Use `material`, `finish` or `color` for the plinth.", node: <><DiscPlayer span="2x2" />
<DiscPlayer span="3x3" material="night" />
<DiscPlayer span="4x3" material="office" label="4x3" /></>, compact: true },
    { title: "Overhang", text: "Use `overhang` for a disc a little wider than its plinth, so its edge hangs over the sides. It lies over the parts beside it, so leave it room.", node: <><DiscPlayer />
<DiscPlayer overhang />
<DiscPlayer overhang disc="ochre" material="night" /></>, compact: true, wrap: (x) => <div className="flex gap-6 p-4">{x}</div> },
    { title: "Disc", text: "Use `disc` to print the disc in a palette colour. Without it, the disc is a bare mirror. Its marks print dark on a light colour and light on a dark one.", node: <><DiscPlayer />
<DiscPlayer disc="ochre" />
<DiscPlayer disc="cobalt" />
<DiscPlayer disc="chalk" /></>, compact: true },

    { title: "Playing", text: "With no props it runs itself: press the disc and it spins up to 360 turns a minute, and press again to stop it. At speed its marks smear into rings, and its colours seem to creep, as on any fast wheel. Use `defaultPlaying` to start it spinning, or `playing` and `onPlayingChange` to control it yourself. Use `disabled` to lock it: pressing does nothing, and it keeps turning or stays stopped as it was.", node: <><DiscPlayer />
<DiscPlayer defaultPlaying disc="ochre" /></>, compact: true },
    { title: "Flush", text: "Use `flush` to drop the plinth, so the tray is cut straight into the case.", node: <><SynthKit material="studio">
  <Case cols={5} rows={3} material="lathe" aria-label="Flush disc player">
    <DiscPlayer flush />
    <Dial at="4,1" flush knob="cylinder" label="Level" />
    <Dial at="5,1" flush knob="cylinder" cap="brick" label="Tone" />
    <Pocket at="4,2" span="2x1">
      <Toggle legend="play" tone="ok" />
      <Key legend="▸▸" aria-label="Next track" />
    </Pocket>
    <Display at="4,3" span="2x1" flush label="Track 3" value="1:24" />
  </Case>
</SynthKit></>, compact: true },

  ],
  part: "DiscPlayer",
  keys: [["Space · Enter", "Starts or stops the disc."]],
  behaviour: [
    "Press the disc to start or stop it. It clunks as it does.",
    "It turns at 360 turns a minute. It spins up as it starts and runs down as it stops.",
    "It plays no music. The clunk is its only sound.",
  ],
  a11y: [
    "Read as a group named by its label, which says whether it is playing.",
    "Inside the group, the disc is a button named Play, pressed or not.",
    "With reduced motion, the disc doesn't turn. While playing, it shows its marks smeared into rings, held still.",
  ],
  related: ["record-player", "toggle"],
})
