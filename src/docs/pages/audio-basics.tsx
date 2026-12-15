import * as React from "react"
import TABLES from "virtual:props"
import { Case, Pocket } from "@/components/synthkit/case"
import { Keybed } from "@/components/synthkit/keybed"
import { Pad } from "@/components/synthkit/pad"
import { Dial } from "@/components/synthkit/dial"
import { useSynth, useDrums, DRUMS, type Drum } from "@/lib/sounds"
import { PageHead, H2, P, Preview, Props, Install, Code } from "@docs/page"
import { href } from "@docs/nav"

/* Audio basics: lib/sounds, a synth voice for keys and drums for pads. Each demo holds the instrument it plays, so its
   code is written out by hand (a demo with state the code must show). */

/** A keybed into a synth voice, with its filter on a Dial. */
function KeysDemo() {
  const [cutoff, setCutoff] = React.useState(60)
  const synth = useSynth({ cutoff })
  return (
    <Case cols={9} rows={2} aria-label="Synth voice">
      <Keybed at="1,1" keys={8} from="C4" shortcuts
        onNoteChange={(note, down, midi) => (down ? synth.noteOn(midi) : synth.noteOff(midi))} />
      <Dial at="9,1.5" flush label="Cutoff" value={cutoff} onValueChange={setCutoff} />
    </Case>
  )
}
const KEYS_CODE = `const [cutoff, setCutoff] = React.useState(60)
const synth = useSynth({ cutoff })

<Case cols={9} rows={2} aria-label="Synth voice">
  <Keybed at="1,1" keys={8} from="C4" shortcuts
    onNoteChange={(note, down, midi) => (down ? synth.noteOn(midi) : synth.noteOff(midi))} />
  <Dial at="9,1.5" flush label="Cutoff" value={cutoff} onValueChange={setCutoff} />
</Case>`

/** The four drums of a basic kit, the first four in DRUMS. */
const FOUR = DRUMS.slice(0, 4)
const LEGEND: Partial<Record<Drum, string>> = { kick: "Kick", snare: "Snare", hat: "Hat", clap: "Clap" }
/** Z X over C V: the bottom-left corner of the keyboard, clear of the keybed's A to K. */
const KEY: Partial<Record<Drum, string>> = { kick: "z", snare: "x", hat: "c", clap: "v" }
/** Four pads into the drums, struck at the velocity of the hit. */
function PadsDemo() {
  const drums = useDrums()
  return (
    <Case cols={4} rows={4} aria-label="Drums">
      <Pocket at="1,1" span="4x4">
        {FOUR.map((d) => <Pad key={d} span="2x2" legend={LEGEND[d]} shortcut={KEY[d]} onPressedChange={(down, velocity) => down && drums.play(d, velocity)} />)}
      </Pocket>
    </Case>
  )
}
const PADS_CODE = `const drums = useDrums()

<Case cols={4} rows={4} aria-label="Drums">
  <Pocket at="1,1" span="4x4">
    <Pad span="2x2" legend="Kick" shortcut="z" onPressedChange={(down, velocity) => down && drums.play("kick", velocity)} />
    <Pad span="2x2" legend="Snare" shortcut="x" onPressedChange={(down, velocity) => down && drums.play("snare", velocity)} />
    <Pad span="2x2" legend="Hat" shortcut="c" onPressedChange={(down, velocity) => down && drums.play("hat", velocity)} />
    <Pad span="2x2" legend="Clap" shortcut="v" onPressedChange={(down, velocity) => down && drums.play("clap", velocity)} />
  </Pocket>
</Case>`

export function AudioBasics() {
  return (
    <>
      <PageHead title="Audio basics" lede="SynthKit's sounds are a synth voice for keys and drums for pads, made in the browser. Connect a part's event to a note, and the note plays." />
      <Preview minH={240} code={KEYS_CODE}><KeysDemo /></Preview>

      <H2 id="install">Install</H2>
      <P>Sounds are one file, <code>lib/sounds.ts</code>. It loads no samples and needs no library beyond SynthKit's own. Most settings run from 0 to 100, the same range as a Dial or Fader, so a part's value goes straight in.</P>
      <Install name="sounds" />

      <H2 id="synth">A synth for keys</H2>
      <P><code>useSynth</code> gives a synth voice that lasts as long as your component. When a key goes down, call <code>noteOn</code> with its MIDI note number, where 60 is middle C. When it comes up, call <code>noteOff</code>. A Keybed's <code>onNoteChange</code> tells you both. Settings you pass update as their values change, so the <code>cutoff</code> follows the Dial above. To play the demo, press its keys or type A to K.</P>

      <H2 id="drums">Drums for pads</H2>
      <P><code>useDrums</code> gives nine drums: a kick, a snare, a closed and an open hat, a clap, a tom, a rim, a ride and a crash. A closed hat cuts an open one short, as on a real hi-hat. The demo plays the first four. Call <code>play</code> when a Pad goes down. The Pad's <code>onPressedChange</code> also gives the <a href={href("glossary", "velocity")}>velocity</a>, how hard you struck it. A softer hit plays quieter. Each pad here has a <code>shortcut</code>, Z, X, C or V, printed in its corner.</P>
      <Preview minH={360} code={PADS_CODE}><PadsDemo /></Preview>

      <H2 id="synth-settings">Synth settings</H2>
      <P>Pass any of these to <code>useSynth</code>, or change them while it plays with <code>synth.set</code>.</P>
      <Props rows={TABLES.Synth.props} head={["Setting", "Type", "Default", ""]} />

      <H2 id="drum-settings">Drum settings</H2>
      <P>Pass any of these to <code>useDrums</code>, or later to <code>drums.set</code>. All nine share them.</P>
      <Props rows={TABLES.Drums.props} head={["Setting", "Type", "Default", ""]} />

      <H2 id="in-time">Notes in time</H2>
      <P>A note plays at once. To play it later, pass a time as the last argument to <code>noteOn</code>, <code>noteOff</code> or <code>play</code>. The time is in seconds on the audio context's clock, which <code>audioContext().currentTime</code> reads. The browser then starts the note on that exact moment. This file plays one bar of four kicks at 120 BPM, with a hat between each.</P>
      <Code file="bar.tsx">{`import { audioContext } from "@/lib/synthkit"
import { Key } from "@/components/synthkit/key"
import { useDrums } from "@/lib/sounds"

export function Bar() {
  const drums = useDrums()
  const play = () => {
    const start = audioContext()!.currentTime + 0.05
    for (let beat = 0; beat < 4; beat++) {
      drums.play("kick", 1, start + beat * 0.5)
      drums.play("hat", 0.6, start + beat * 0.5 + 0.25)
    }
  }
  return <Key legend="play" onClick={play} />
}`}</Code>

      <H2 id="steps">A step clock</H2>
      <P>For a pattern that goes round, as on a <a href={href("step-grid")}>Step grid</a>, <code>useSteps</code> keeps the time for you. While <code>playing</code> is true it calls <code>onStep</code> once for each sixteenth, a little before it sounds, with the step and its time on the audio clock. Play that step's notes there, at that time. It returns the step sounding now, or −1 when stopped, so a key can light as its step plays.</P>
      <Code file="four-on-the-floor.tsx">{`import * as React from "react"
import { Toggle } from "@/components/synthkit/key"
import { useDrums, useSteps } from "@/lib/sounds"

export function FourOnTheFloor() {
  const drums = useDrums()
  const [playing, setPlaying] = React.useState(false)
  const step = useSteps({
    playing,
    tempo: 120,
    onStep: (i, time) => {
      if (i % 4 === 0) drums.play("kick", 1, time)
      if (i % 4 === 2) drums.play("hat", 0.5, time)
    },
  })
  return <Toggle legend="play" tone="ok" lit={step % 4 === 0} pressed={playing} onPressedChange={setPlaying} />
}`}</Code>
      <Props rows={TABLES.Steps.props} head={["Setting", "Type", "Default", ""]} />

      <H2 id="when-it-plays">When it plays</H2>
      <P>Browsers start audio only after a click or a key press. Each note here comes from one, so sound starts with the first note. The voices share the page's audio context, its one sound output, with the parts' own clicks. Outside React, <code>createSynth</code> and <code>createDrums</code> do the same without a hook. Call <code>dispose</code> when you're done to free the audio.</P>

      <H2 id="past-the-basics">Past the basics</H2>
      <P>For a fuller sound, drive one of the <a href={href("engines")}>engines</a> that run in the browser. To play a synth or your <a href={href("glossary", "daw")}>DAW</a>, the software you record music in, send <a href={href("midi")}>MIDI</a> out of the page. To ship your instrument as a plugin, or to play a hardware instrument, see <a href={href("plugins-and-hardware")}>Plugins and hardware</a>.</P>
    </>
  )
}
