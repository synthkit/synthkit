import * as React from "react"
import { Pip, type Tone } from "@/lib/synthkit"
import { Toggle } from "@/components/synthkit/key"
import { Case } from "@/components/synthkit/case"
import USAGE from "@docs/usage/toggle.tsx?raw"
import { ComponentPage } from "@docs/part-page"
import { Glyph } from "@/lib/glyphs"
import { Pocket } from "@/components/synthkit/case"
import { useDrums, useSteps } from "@/lib/sounds"

/* The lead demo plays: the first key runs a bar of drums, and the eight rubber Toggles are its eight eighth notes. A
   Toggle that is on lights orange through its cap and claps on its step; the step playing lights blue, with lit. */
function StepRow() {
  const drums = useDrums()
  const [playing, setPlaying] = React.useState(false)
  const [on, setOn] = React.useState([false, false, true, false, false, true, true, false])
  const step = useSteps({
    playing,
    onStep: (i, time) => {
      if (i % 4 === 0) drums.play("kick", 1, time)
      if (i % 4 === 2) drums.play("hat", 0.5, time)
      if (i % 2 === 0 && on[i / 2]) drums.play("clap", 0.9, time)
    },
  })
  return (
    <Case cols={9.25} rows={1} aria-label="Step row">
      <Pocket at="1,1" span="1x1">
        <Toggle legend={<Glyph name="play" />} aria-label="Play" tone="ok" pressed={playing} onPressedChange={setPlaying} />
      </Pocket>
      <Pocket at="2.25,1" span="8x1">
        {on.map((x, i) => {
          const now = step >> 1 === i
          return <Toggle key={i} profile="rubber" indicator="cap" legend={String(i + 1)} aria-label={`Step ${i + 1}`} tone={now ? "mode" : "active"} lit={now} pressed={x} onPressedChange={(v) => setOn((o) => o.map((y, j) => (j === i ? v : y)))} />
        })}
      </Pocket>
    </Case>
  )
}

export const TogglePage = () => ComponentPage({
  use: [
    "Use it for a setting that stays on until you turn it off, such as record or loop.",
    "A [latching](glossary#latching) key stays on after you let go.",
    "With no legend, it is an on/off key in a settings list.",
    "For one choice from several, use Segmented.",
  ],
  anatomy: [
    ["Well", "The shadowed hollow the key sits in and presses into."],
    ["Body", "The square base that moves down when pressed and springs back."],
    ["Cap", "The top you press. `profile` sets its shape, as on a Key."],
    ["Legend", "The text or icon printed on the cap."],
    ["Indicator", "A small light above the legend. It stays lit while the toggle is on. On flat and rubber keys, `indicator` gives it another form: a window across the top of the cap, the whole cap, a ring round it or the legend itself, as on a [Key](key#indicator)."],
  ],
  spans: ["1x1", "1x1, 2x1, 4x1, 1x2 and 2x2. Small keys take 0.5x0.5, 1x0.5 and 2x0.5. Keyboard widths from 1.25 to 2.25 also work. A toggle is at least half a cell each way."],
  title: "Toggle", lede: "A Toggle is a latching key. Press it once for on and again for off. It springs back like any key, and its indicator shows when it is on.",
  install: "key",
  usage: { file: "record.tsx", code: USAGE },
  main: { minH: 260, node: <StepRow />, code: `const drums = useDrums()
const [playing, setPlaying] = React.useState(false)
const [on, setOn] = React.useState([false, false, true, false, false, true, true, false])
const step = useSteps({
  playing,
  onStep: (i, time) => {
    if (i % 4 === 0) drums.play("kick", 1, time)
    if (i % 4 === 2) drums.play("hat", 0.5, time)
    if (i % 2 === 0 && on[i / 2]) drums.play("clap", 0.9, time)
  },
})

<Case cols={9.25} rows={1} aria-label="Step row">
  <Pocket at="1,1" span="1x1">
    <Toggle legend={<Glyph name="play" />} aria-label="Play" tone="ok" pressed={playing} onPressedChange={setPlaying} />
  </Pocket>
  <Pocket at="2.25,1" span="8x1">
    {on.map((x, i) => {
      const now = step >> 1 === i
      return (
        <Toggle key={i} profile="rubber" indicator="cap" legend={String(i + 1)} aria-label={\`Step \${i + 1}\`}
          tone={now ? "mode" : "active"} lit={now} pressed={x}
          onPressedChange={(v) => setOn((o) => o.map((y, j) => (j === i ? v : y)))} />
      )
    })}
  </Pocket>
</Case>` },
  play: "Press the play key to run a bar of drums. Keys 1 to 8 are its eight steps: each one that is on lights orange and claps on its step, and the step playing lights blue. Press them as it runs to change the beat. `useSteps`, the step clock, is in [`lib/sounds`](basics#steps).",
  examples: [
    { title: "Profile", text: "Use `profile` to choose the cap's shape, as on a [Key](key#profile). A flat or rubber Toggle with `indicator=\"cap\"` lights all over when it is on, as a groovebox's step keys do. `indicator` also takes `ring` and `window`, as on a [Key](key#indicator).", node: <><Case cols={6} rows={1} aria-label="Toggle profiles">
  <Toggle legend="1" defaultPressed />
  <Toggle profile="flat" legend="2" defaultPressed />
  <Toggle profile="rubber" legend="3" defaultPressed />
  <Toggle profile="rubber" indicator="cap" legend="4" defaultPressed />
  <Toggle profile="flat" indicator="cap" legend="5" defaultPressed />
  <Toggle profile="flat" indicator="window" legend="6" defaultPressed />
</Case></> },
    { title: "Legend", text: "Leave out `legend` for an on/off key in a list of settings, and name it with `aria-label`.", node: <><Case cols={2} rows={1} aria-label="Settings">
  <Toggle tone="ok" aria-label="Monitor input" defaultPressed />
  <Toggle tone="ok" aria-label="Metronome" />
</Case></> },
    { title: "Size", text: "Use `span` to set the size, as on a Key.", node: <><Case cols={3} rows={2} aria-label="Toggle sizes">
  <Toggle at="1,1" legend="hold" span="2x1" tone="mode" defaultPressed />
  <Toggle at="3,1" legend="on" span="1x2" tone="ok" />
</Case></> },
    { title: "Tone", text: "Use `tone` for the colour of the [indicator](glossary#indicator) when it is on; pick the tone for what on means. Use `lit` to light it in its tone while it is off, for state held elsewhere, such as the step a sequencer is playing, as on the last. It is still on or off as before.", node: <><Case cols={6} rows={1} aria-label="Tones">
  <Toggle legend="act" defaultPressed />
  <Toggle legend="run" tone="ok" defaultPressed />
  <Toggle legend="att" tone="attention" defaultPressed />
  <Toggle legend="rec" tone="alert" defaultPressed />
  <Toggle legend="mode" tone="mode" defaultPressed />
  <Toggle profile="rubber" indicator="cap" legend="step" tone="mode" lit />
</Case></> },
    { title: "Shortcut", text: "Use `shortcut` to let a computer key turn it on and off from anywhere on the page.", node: <><Case cols={1} rows={1} aria-label="Shortcut">
  <Toggle legend="rec" tone="alert" shortcut="R" />
</Case></> },
    { title: "Disabled", text: "Use `disabled` to lock it. Its indicator becomes an unlit socket.", node: <><Case cols={2} rows={1} aria-label="Disabled toggle">
  <Toggle legend="mon" tone="ok" defaultPressed />
  <Toggle legend="mon" tone="ok" defaultPressed disabled />
</Case></> },
  ],
  part: "Toggle",
  keys: [
    ["Space · Enter", "Turns it on or off."],
    ["Its shortcut", "Turns it on or off, unless you are typing in a text field."],
  ],
  behaviour: [
    "It goes down 4.5% of a cell and springs fully back on the shared spring (stiffness 11000, damping 200). It never stays down. Its indicator shows that it is on.",
    "It turns on or off as it goes down. On a touch screen it acts on release, so a scroll that starts on it doesn't press it.",
    "It clicks as it goes down, and a little higher as it comes back up.",
  ],
  a11y: [
    "Read as a button with a pressed state, from `aria-pressed`.",
    "It is named by its legend, or by `aria-label`.",
  ],
  related: ["segmented", "key", "switch", "keyboard", "pad-bank"],
})
