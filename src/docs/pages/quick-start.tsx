import * as React from "react"
import { SynthKit } from "@/lib/synthkit"
import { Key } from "@/components/synthkit/key"
import { Dial } from "@/components/synthkit/dial"
import { Case } from "@/components/synthkit/case"
import { Display } from "@/components/synthkit/display"
import { useSynth } from "@/lib/sounds"
import { PageHead, H2, P, Preview, Install } from "@docs/page"
import { href } from "@docs/nav"

function Step2() {
  const [volume, setVolume] = React.useState(40)
  return (
    <div className="flex flex-col items-center gap-3">
      <Dial label="Volume" value={volume} onValueChange={setVolume} />
      <span className="font-mono text-[12px] text-[var(--ink2)]">volume = {volume}</span>
    </div>
  )
}
function Step3({ night }: { night?: boolean }) {
  const [volume, setVolume] = React.useState(40)
  const [playing, setPlaying] = React.useState(false)
  const body = (
    <Case cols={3} rows={1} aria-label="Player">
      <Key legend="play" tone="ok" onClick={() => setPlaying(true)} />
      <Key legend="stop" onClick={() => setPlaying(false)} />
      <Dial label="Volume" value={volume} onValueChange={setVolume} />
    </Case>
  )
  return (
    <div className="flex flex-col items-center gap-3">
      {night ? <SynthKit material="night" density="compact">{body}</SynthKit> : body}
      <span className="font-mono text-[12px] text-[var(--ink2)]">{playing ? "playing" : "stopped"} · volume = {volume}</span>
    </div>
  )
}

function Step5() {
  const [volume, setVolume] = React.useState(40)
  const [playing, setPlaying] = React.useState(false)
  return (
    <Case cols={5} rows={1} aria-label="Player">
      <Display span="2x1" label="Volume" value={volume} unit="%" status={[{ label: "Play", tone: "ok", on: playing }]} />
      <Key legend="play" tone="ok" onClick={() => setPlaying(true)} />
      <Key legend="stop" onClick={() => setPlaying(false)} />
      <Dial label="Volume" value={volume} onValueChange={setVolume} />
    </Case>
  )
}

function Step6() {
  const [volume, setVolume] = React.useState(40)
  const [playing, setPlaying] = React.useState(false)
  const synth = useSynth({ level: volume })
  return (
    <Case cols={5} rows={1} aria-label="Player">
      <Display span="2x1" label="Volume" value={volume} unit="%" status={[{ label: "Play", tone: "ok", on: playing }]} />
      <Key legend="play" tone="ok" onClick={() => { synth.noteOn(57); setPlaying(true) }} />
      <Key legend="stop" onClick={() => { synth.allOff(); setPlaying(false) }} />
      <Dial label="Volume" value={volume} onValueChange={setVolume} />
    </Case>
  )
}

export function QuickStart() {
  return (
    <>
      <PageHead title="Quick start" lede="Put a Dial in your app, put it in a case with two keys, then make it play a note. This takes a few minutes once you set up the registry." />
      <H2 id="install" step={1}>Add the parts</H2>
      <P>Add the four parts this page uses, and the sounds. The command needs the registry in <code>components.json</code> first, as <a href={href("installation")}>Installation</a> shows.</P>
      <Install name={["dial", "key", "case", "display", "sounds"]} />
      <H2 id="dial" step={2}>A Dial in your app</H2>
      <P>Give the Dial a <code>value</code>, and a function that changes it as <code>onValueChange</code>. It works like any controlled input. It sits in your layout at one <a href={href("glossary", "cell")}>cell</a>, 72px square at default density.</P>
      <Preview minH={220} file="volume.tsx" code={`import * as React from "react"
import { Dial } from "@/components/synthkit/dial"

export function Volume() {
  const [volume, setVolume] = React.useState(40)
  return <Dial label="Volume" value={volume} onValueChange={setVolume} />
}`}><Step2 /></Preview>
      <H2 id="case" step={3}>Put it in a case</H2>
      <P>Write the parts inside a Case. A <a href={href("glossary", "case")}>case</a> is the body of an instrument, and it holds parts on a grid. Parts fill it in the order you write them, left to right. This one is three cells wide, for play, stop and the Dial. To put a part at an exact column and row, give it <code>at</code>.</P>
      <Preview minH={240} code={`import { Case } from "@/components/synthkit/case"
import { Key } from "@/components/synthkit/key"

const [playing, setPlaying] = React.useState(false)

<Case cols={3} rows={1} aria-label="Player">
  <Key legend="play" tone="ok" onClick={() => setPlaying(true)} />
  <Key legend="stop" onClick={() => setPlaying(false)} />
  <Dial label="Volume" value={volume} onValueChange={setVolume} />
</Case>`}><Step3 /></Preview>
      <H2 id="defaults" step={4}>Set defaults for a region</H2>
      <P>Wrap the Case in <code>&lt;SynthKit&gt;</code>. It sets the material, density, sound and sun for the parts inside it. Here the parts are Night, a dark <a href={href("glossary", "material")}>material</a>. Compact <a href={href("glossary", "density")}>density</a> makes each cell 56px.</P>
      <P>A Case keeps its own material, Alloy by default. To change it, set <code>material</code> on the Case. A Case given a material also passes it to any part that no <code>&lt;SynthKit&gt;</code> sets.</P>
      <Preview minH={220} code={`import { SynthKit } from "@/lib/synthkit"

<SynthKit material="night" density="compact">
  <Case cols={3} rows={1} aria-label="Player">
    <Key legend="play" tone="ok" onClick={() => setPlaying(true)} />
    <Key legend="stop" onClick={() => setPlaying(false)} />
    <Dial label="Volume" value={volume} onValueChange={setVolume} />
  </Case>
</SynthKit>`}><Step3 night /></Preview>
      <H2 id="show" step={5}>Show what it does</H2>
      <P>Add a Display, a screen that shows a value and a row of <a href={href("glossary", "indicator")}>indicators</a>. Give it the volume and whether the player is playing. It then shows each change you make.</P>
      <Preview minH={240} code={`import { Display } from "@/components/synthkit/display"

<Case cols={5} rows={1} aria-label="Player">
  <Display span="2x1" label="Volume" value={volume} unit="%"
    status={[{ label: "Play", tone: "ok", on: playing }]} />
  <Key legend="play" tone="ok" onClick={() => setPlaying(true)} />
  <Key legend="stop" onClick={() => setPlaying(false)} />
  <Dial label="Volume" value={volume} onValueChange={setVolume} />
</Case>`}><Step5 /></Preview>
      <H2 id="sound" step={6}>Make it sound</H2>
      <P>Add a synth voice with <code>useSynth</code>. Play starts a note, and Stop lets every note go. Pass the Dial's value as the synth's <code>level</code>. Then the knob sets how loud the note is, as it plays. At 40 the note is quiet, so turn it up.</P>
      <Preview minH={240} code={`import { useSynth } from "@/lib/sounds"

const synth = useSynth({ level: volume })

<Case cols={5} rows={1} aria-label="Player">
  <Display span="2x1" label="Volume" value={volume} unit="%"
    status={[{ label: "Play", tone: "ok", on: playing }]} />
  <Key legend="play" tone="ok" onClick={() => { synth.noteOn(57); setPlaying(true) }} />
  <Key legend="stop" onClick={() => { synth.allOff(); setPlaying(false) }} />
  <Dial label="Volume" value={volume} onValueChange={setVolume} />
</Case>`}><Step6 /></Preview>
      <H2 id="next">Next</H2>
      <P>To build a larger instrument, read <a href={href("building")}>Building an instrument</a>. It covers the stage, pockets, fixtures and print. For keys, drums and notes in time, read <a href={href("basics")}>Audio basics</a>.</P>
    </>
  )
}
