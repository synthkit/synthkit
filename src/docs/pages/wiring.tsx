/* Wiring it up: how parts connect to an app. Order: one small player that does all of it, then the value each part
   takes and gives, changing or committing, showing state held elsewhere, shortcuts, sound and saving a preset. The
   player's code is printed whole, and llms-full.txt takes it from PLAYER_CODE as its worked example. */
import * as React from "react"
import { Case } from "@/components/synthkit/case"
import { Display } from "@/components/synthkit/display"
import { Key } from "@/components/synthkit/key"
import { Dial } from "@/components/synthkit/dial"
import { useSynth } from "@/lib/sounds"
import { PageHead, H2, P, Preview, Table, Code } from "@docs/page"
import { href } from "@docs/nav"

export const PLAYER_CODE = `import * as React from "react"
import { Case } from "@/components/synthkit/case"
import { Display } from "@/components/synthkit/display"
import { Key } from "@/components/synthkit/key"
import { Dial } from "@/components/synthkit/dial"
import { useSynth } from "@/lib/sounds"

export function Player() {
  const [volume, setVolume] = React.useState(60)
  const [playing, setPlaying] = React.useState(false)
  const synth = useSynth({ level: volume })
  const play = () => { synth.noteOn(60); setPlaying(true) }
  const stop = () => { synth.allOff(); setPlaying(false) }
  return (
    <Case cols={5} rows={1} aria-label="Player">
      <Display span="2x1" label="Volume" value={volume} unit="%"
        status={[{ label: "Play", tone: "ok", on: playing }]} />
      <Key legend="play" tone="ok" lit={playing} shortcut="P" onClick={play} />
      <Key legend="stop" shortcut="S" onClick={stop} />
      <Dial label="Volume" value={volume} onValueChange={setVolume} />
    </Case>
  )
}`

/** The player, as PLAYER_CODE prints it. */
function Player() {
  const [volume, setVolume] = React.useState(60)
  const [playing, setPlaying] = React.useState(false)
  const synth = useSynth({ level: volume })
  const play = () => { synth.noteOn(60); setPlaying(true) }
  const stop = () => { synth.allOff(); setPlaying(false) }
  return (
    <Case cols={5} rows={1} aria-label="Player">
      <Display span="2x1" label="Volume" value={volume} unit="%"
        status={[{ label: "Play", tone: "ok", on: playing }]} />
      <Key legend="play" tone="ok" lit={playing} shortcut="P" onClick={play} />
      <Key legend="stop" shortcut="S" onClick={stop} />
      <Dial label="Volume" value={volume} onValueChange={setVolume} />
    </Case>
  )
}

export function Wiring() {
  return (
    <>
      <PageHead title="Wiring it up" lede="Parts work like React inputs. Each takes its value from your state and tells you when it changes, so the rest of your app can show it, play it or save it." />
      <Preview minH={240} file="player.tsx" code={PLAYER_CODE}><Player /></Preview>
      <P>Press play, or P, and turn Volume. The Dial's value lives in your state, the Display shows it, and the synth plays at it. Stop, or S, lets the note go.</P>

      <H2 id="value">Value and change</H2>
      <P>Give a part its value and a function to change it, and it is controlled, like any React input. Give it only a default, and it keeps its own value and still tells you each change.</P>
      <Table head={["Parts", "Value", "Default", "Tells you"]} rows={[
        ["Dial, Encoder, Fader, Ribbon, Wheel", <code>value</code>, <code>defaultValue</code>, <code>onValueChange(number)</code>],
        ["Stick", <code>value</code>, "—", <><code>onValueChange({"{ x, y }"})</code>, −1 to 1, back to centre when let go</>],
        ["Selector, Roller, SlideSwitch, Segmented", <code>value</code>, <code>defaultValue</code>, <><code>onValueChange(string)</code>, the chosen option</>],
        ["Switch", <code>checked</code>, <code>defaultChecked</code>, <code>onCheckedChange(boolean)</code>],
        ["Toggle", <code>pressed</code>, <code>defaultPressed</code>, <code>onPressedChange(boolean)</code>],
        ["RecordPlayer, DiscPlayer", <code>playing</code>, <code>defaultPlaying</code>, <code>onPlayingChange(boolean)</code>],
        ["Key, Button", "—", "—", <><code>onClick</code>; a Key also <code>onPressedChange(boolean)</code> as it goes down and up</>],
        ["Pad", "—", "—", <><code>onPressedChange(pressed, velocity)</code> and <code>onPressureChange(pressure)</code></>],
        ["Keybed", "—", "—", <><code>onNoteChange(note, pressed, midi)</code></>],
      ]} />
      <P>Readouts only take a value: <code>value</code> on a Display, Meter, Gauge and SlideRule, and <code>on</code> or <code>level</code> on a Lamp.</P>

      <H2 id="commit">Changing or committing</H2>
      <P>A Dial, Encoder or Fader calls <code>onValueChange</code> at every step as it moves, and <code>onValueCommit</code> once, when you let go, after a key press or when the scroll wheel stops. Follow the change for what you hear and see. Use the commit for anything that should happen once a move is done, such as an undo step or a save.</P>
      <Code file="cutoff.tsx">{`<Dial
  label="Cutoff"
  value={cutoff}
  onValueChange={setCutoff}
  onValueCommit={(v) => saveUndoStep({ cutoff: v })}
/>`}</Code>

      <H2 id="showing">Showing state held elsewhere</H2>
      <P>A Key springs back when let go, so its light shows what your app holds, not what the key holds. Give a Key, Toggle or Pad <code>lit</code> to keep its light on, as the play key above does while the note sounds. Give a Keybed <code>held</code>, a list of notes, to light keys you didn't press, and a Button <code>active</code> to light it. A Display shows named lights in <code>status</code>. Which colour each light takes is on <a href={href("state")}>State and tone</a>.</P>

      <H2 id="shortcuts">Shortcuts</H2>
      <P>Give a Key, Toggle, Button or Pad a <code>shortcut</code>, such as <code>shortcut="R"</code> or <code>shortcut="Space"</code>, and that key presses it from anywhere on the page, with no focus needed. A Keybed with <code>shortcuts</code> plays from the letter row, and each kit plays from the keyboard unless you set <code>shortcuts</code> to false. Letters match in either case. A Key or Toggle prints its shortcut in a corner of the cap, and every part tells screen readers about it.</P>
      <P>A shortcut does nothing while the key repeats, with Ctrl, Alt or Cmd held, or on a disabled part. A focused text field, select, menu, list or grid keeps every key. Any other focused control keeps the keys it uses, such as Space, Enter, Tab, Escape, the arrows, Home, End and the page keys. Two parts given the same shortcut both act, so give each its own.</P>

      <H2 id="sound">Sound</H2>
      <P>The parts click as you play them. To make notes and drums, add <code>@synthkit/sounds</code> and call it from a part's event: <code>synth.noteOn(60)</code> plays middle C, numbered as in MIDI, and <code>synth.allOff()</code> lets every note go. Most settings run from 0 to 100, like a Dial, so a value goes straight in, as Volume does above. <a href={href("basics")}>Audio basics</a> has the synth, the drums and a step clock.</P>

      <H2 id="presets">Saving a preset</H2>
      <P>A preset is your own state. Keep the values that make a sound in one object, give each part its value from it, and save or load the object however your app stores things. <a href={href("with-shadcn")}>With shadcn</a> saves and loads presets this way, with a shadcn menu.</P>
      <Code file="presets.tsx">{`const [sound, setSound] = React.useState({ cutoff: 60, res: 20 })

<Dial label="Cutoff" value={sound.cutoff} onValueChange={(v) => setSound({ ...sound, cutoff: v })} />
<Dial label="Res" value={sound.res} onValueChange={(v) => setSound({ ...sound, res: v })} />

const save = () => localStorage.setItem("preset", JSON.stringify(sound))
const load = () => setSound({ ...sound, ...JSON.parse(localStorage.getItem("preset") ?? "{}") })`}</Code>
    </>
  )
}
