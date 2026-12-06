import * as React from "react"
import { SynthKit } from "@/lib/synthkit"
import { Keybed } from "@/components/synthkit/keybed"
import { Case } from "@/components/synthkit/case"
import { Dial } from "@/components/synthkit/dial"
import USAGE from "@docs/usage/keybed.tsx?raw"
import { ComponentPage } from "@docs/part-page"
import { useSynth } from "@/lib/sounds"

/** The lead demo plays: the keybed into a synth voice from lib/sounds. */
function Keys() {
  const synth = useSynth()
  return <Keybed keys={8} from="C3" shortcuts onNoteChange={(note, down, midi) => (down ? synth.noteOn(midi) : synth.noteOff(midi))} />
}

/** The notes as they're played, under a keybed. */
function PlayDemo() {
  const [notes, setNotes] = React.useState<[string, number][]>([])
  return (
    <SynthKit density="compact"><div className="flex flex-col items-center gap-3">
      <Keybed keys={8} onNoteChange={(note, down, midi) => setNotes((n) => (down ? [...n.filter((x) => x[1] !== midi), [note, midi]] : n.filter((x) => x[1] !== midi)))} />
      <p className="m-0 min-h-[1.5em] font-mono text-[13px] text-[var(--muted)]">{notes.length ? notes.map(([n, m]) => `${n} · ${m}`).join("   ") : "Press or drag across the keys"}</p>
    </div></SynthKit>
  )
}

export const KeybedPage = () => ComponentPage({
  use: [
    "Use it for the keys of a synth, a sampler or a piano.",
    "It brings its own [bed](glossary#bed), the dark recess keys sit in, so it needs no Pocket.",
    "For one key, or a row of named choices, use a Key or Segmented.",
  ],
  anatomy: [
    ["Bed", "The dark bed the keys sit in. On a pill keybed it is cut round the keys, like pockets; on a rubber keybed it is one dark plate round both rows, a step lighter, with a groove round each key and its corners following the end keys. With `mat`, the bed is a rubber plate edged with a seam, in place of a recess, and each rubber key stands up out of it with no dark ring."],
    ["Naturals", "The white keys, one cell wide by default, in the part's own material."],
    ["Sharps", "The black keys, in Carbon, over the seams between naturals."],
    ["Print", "Each C, named with its octave, or your own legend on any key. On rubber, every legend prints at one size. With `shortcuts`, each key's letter: in its corner, or on rubber, centred at the top of the key, over its bar."],
    ["Indicator", "A small light on each note in `held`. On a rubber keybed with `indicator=\"bar\"`, a light pipe in every key, centred, or with a legend at its foot, stopping just over it, a dark lens in its own colour when off, and lit while it is down or held."],
  ],
  spans: ["keys × 2", "`keys` × `width` cells wide, with `width` 1 by default, and `rows` tall, up to 6, in quarter cells (halves on rubber). Piano goes down to 1 row, round to 2, and pill and rubber to 3. Pill and rubber are 3 by default, rubber's sharps and naturals each taking half. A keybed takes no `span`."],
  title: "Keybed", lede: "A Keybed is the keys of a musical instrument, set in their own bed. Its profile is piano, round, pill or rubber.",
  install: "keybed",
  usage: { file: "keyboard.tsx", code: USAGE },
  main: { minH: 260, node: <Keys />, code: `const synth = useSynth()

<Keybed keys={8} from="C3" shortcuts
  onNoteChange={(note, down, midi) => (down ? synth.noteOn(midi) : synth.noteOff(midi))} />` },
  play: "Press a key, or drag across the keys, to play. On your own keyboard, A to K play the white keys and W to U the black keys. [Audio basics](basics) covers the synth voice.",
  examples: [
    { title: "Profile", text: "Use `profile` for the shape of the keys: `piano` (the default), `round`, `pill` or `rubber`. Round keys sit in two rows. Pill keys have dark sharps on light tiles over tall naturals, in a bed cut to fit. Rubber keys are silicone pills with round ends, sharps and naturals the same size, all one colour, in a dark plate with a groove round each key, whose corners follow the end keys. They go down half as far and land with a soft knock.", node: <><Keybed keys={8} />
<Keybed keys={8} profile="round" />
<Keybed keys={8} profile="pill" />
<Keybed keys={8} profile="rubber" /></>, compact: true, wrap: (x) => <div className="flex flex-col items-center gap-4">{x}</div> },
    { title: "Reach", text: "On a pill keybed, the sharp row has empty places between E and F, and B and C. Use `blanks` to fill each with a blank tile, or `reach` to let the sharps beside it each reach half into it, by note name or MIDI number. Either way the row runs unbroken, and with reach each dome stays over its note.", node: <><Keybed keys={8} from="C4" profile="pill" />
<Keybed keys={8} from="C4" profile="pill" blanks />
<Keybed keys={8} from="C4" profile="pill" reach={{ "D#4": { right: 0.5 }, "F#4": { left: 0.5 }, "A#4": { right: 0.5 } }} /></>, compact: true, wrap: (x) => <div className="flex flex-col items-center gap-4">{x}</div> },
{ title: "Legends", text: "Use `legends` to print on any key, by note name or MIDI number, such as numbers on the sharps. A legend replaces the octave name on its key. Use `octaves={false}` to print no octave names.", node: <><Keybed keys={8} from="C4" octaves={false} legends={{ "C#4": "1", "D#4": "2", "F#4": "3", "G#4": "4", "A#4": "5" }} />
<Keybed keys={8} from="C4" profile="round" legends={{ C4: "Rec", D4: "Play", E4: "Stop" }} /></>, compact: true, wrap: (x) => <div className="flex flex-col items-center gap-4">{x}</div> },
    { title: "Size", text: "Use `rows` for the height in cells, up to 6. It takes quarters, such as 2.25; rubber takes halves, such as 3.5, so each of its rows stays on quarters. Piano goes down to 1, and its sharps are always 60% of the naturals' length. Round and pill give the sharps the top row, so round goes down to 2 and pill to 3. Rubber goes down to 3, and its sharps and naturals each take half.", node: <><Keybed keys={8} rows={1} />
<Keybed keys={8} rows={3} />
<Keybed keys={8} profile="round" rows={3} /></>, compact: true, wrap: (x) => <div className="flex flex-col items-center gap-4">{x}</div> },
    { title: "Size", text: "Use `width` for the width of each natural: 1 cell (the default), 0.75 or 0.5. Narrow keys keep a keyboard's real pitch beside knobs a cell apart. This works on piano and round keybeds; pill and rubber keys are always one cell wide, so each natural lines up with a column of the case. The cell size itself is the [density](building#density).", node: <><Keybed keys={8} />
<Keybed keys={8} width={0.75} />
<Keybed keys={8} width={0.5} />
<Keybed keys={8} profile="round" width={0.75} /></>, compact: true, wrap: (x) => <div className="flex flex-col items-center gap-4">{x}</div> },
    { title: "Range", text: "Use `from` for the lowest key and `keys` for how many naturals. Start on any natural note.", node: <><Keybed keys={10} from="F2" /></>, compact: true },
    { title: "Held", text: "Use `held` for notes held by something else, such as a hold switch, playback or MIDI in. Name each note or give its MIDI number, and its key lights. The keys still spring back.", node: <><Keybed keys={8} held={["C3", "E3", "G3"]} />
<Keybed keys={8} profile="round" held={[48, 52, 55]} /></>, compact: true, wrap: (x) => <div className="flex flex-col items-center gap-4">{x}</div> },
    { title: "Indicator", text: "On a rubber keybed, use `indicator` for the form of the keys' light: `pip` (the default) or `bar`. A bar is a light pipe set in every key, a dark lens in its own colour when off and lit in its tone while the key is down or held. On a key with no legend it is centred; with one, the legend sits at the key's foot and the bar stops just over it. Use `tone` for the colour they light in, as on Key: `plain` lights white, and its unlit bar is grey: use it on dark rubber, since white hardly shows on light. The other profiles show the pip.", node: <><Keybed keys={8} from="C4" profile="rubber" indicator="bar" octaves={false} legends={{ "C#4": "1", "D#4": "2", "F#4": "3", "G#4": "4", "A#4": "5" }} held={["E4", "G#4"]} />
<Keybed keys={8} from="C4" profile="rubber" held={["E4", "G#4"]} />
<Keybed keys={8} from="C4" profile="rubber" indicator="bar" tone="plain" color="carbon" octaves={false} held={["E4", "G#4"]} /></>, compact: true, wrap: (x) => <div className="flex flex-col items-center gap-4">{x}</div> },
    { title: "Playing", text: "Press a key and drag across the keybed to play each key in turn. `onNoteChange` reports each note as it goes down and comes up, by name and MIDI number. C4 is middle C, MIDI 60. While you drag, the next note starts just before the last one ends, as on a legato keyboard. Each key clicks as it goes down; when the keybed plays your own sound, use `silent` so only your notes are heard.", node: <PlayDemo />, code: `const [notes, setNotes] = React.useState<string[]>([])

<Keybed keys={8} onNoteChange={(note, down) =>
  setNotes((n) => down ? [...n, note] : n.filter((x) => x !== note))} />` },
    { title: "Shortcuts", text: "Use `shortcuts` to play from the computer keyboard. The row from A to the semicolon plays the white keys from the first C, and the row above it plays the black keys. Each key prints its letter.", node: <><Keybed keys={10} shortcuts /></>, compact: true },
    { title: "Disabled", text: "Use `disabled` to lock every key. Its shortcuts do nothing.", node: <SynthKit density="compact"><Keybed keys={8} disabled /></SynthKit>, code: `<Keybed keys={8} disabled />` },
  ],
  part: "Keybed",
  keys: [
    ["Tab", "Moves into and out of the keybed, as one stop."],
    ["← → ↑ ↓", "Moves to the next key down or up."],
    ["Home · End", "Moves to the lowest or highest key."],
    ["Space · Enter", "Plays the focused key while held."],
    ["Letters", "With shortcuts on, play their keys while held."],
  ],
  behaviour: [
    "Each key goes down 4.5% of a cell and springs back on the shared spring (stiffness 11000, damping 200). Rubber keys go down half as far.",
    "A piano key pivots at the back. Its front end turns away from the sun and draws back 0.8%.",
    "A note starts as its key goes down and ends as it comes back up.",
    "Each key clicks as it goes down, and a little higher as it comes back up. Rubber keys land with a soft knock, as a Pad does.",
  ],
  a11y: [
    "Read as a group named Keyboard.",
    "Each key is a button named by its note, such as C♯3, with its letter as a keyboard shortcut.",
    "The keybed is one tab stop, and the arrow keys move between its keys.",
  ],
  related: ["key", "segmented", "pad"],
})
