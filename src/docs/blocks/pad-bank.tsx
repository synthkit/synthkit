import * as React from "react"
import { Key, Toggle } from "@/components/synthkit/key"
import { Case } from "@/components/synthkit/case"
import { Glyph } from "@/lib/glyphs"
import { useDrums, useSynth, useSteps } from "@/lib/sounds"

/* Fifteen dish keys with a glyph each, transport along the top and shift, cue and mute along the bottom.
   It plays, through lib/sounds: Play runs a bar of drums and Stop ends it, the four sound keys play a kick, a chord, a
   clap and a voice, and Mute silences them all. */
const CHORD = [57, 60, 64]
export function PadBank() {
  const [playing, setPlaying] = React.useState(false)
  const [muted, setMuted] = React.useState(false)
  const drums = useDrums({ level: muted ? 0 : 70 })
  const keys = useSynth({ level: muted ? 0 : 70, release: 40 })
  const voice = useSynth({ level: muted ? 0 : 70, wave: "triangle", mod: 45, attack: 20 })
  /* the beat, on the step clock, which plays each hit a little ahead on the audio clock so it keeps time */
  useSteps({
    playing,
    onStep: (i, time) => {
      if (i % 4 === 0) drums.play("kick", 1, time)
      if (i % 4 === 2) drums.play("hat", 0.5, time)
      if (i % 8 === 4) drums.play("clap", 0.8, time)
    },
  })
  return (
    <Case cols={4} rows={4} material="night" aria-label="Pad bank">
      <Toggle at="1,1" profile="dish" color="carbon" legend={<Glyph name="play" />} tone="ok" aria-label="Play" pressed={playing} onPressedChange={setPlaying} />
      <Key at="2,1" profile="dish" color="carbon" legend={<Glyph name="stop" />} aria-label="Stop" onClick={() => setPlaying(false)} />
      <Toggle at="3,1" profile="dish" color="brick" legend={<Glyph name="record" />} aria-label="Record" />
      <Toggle at="4,1" profile="dish" color="carbon" legend={<Glyph name="loop" />} tone="attention" aria-label="Loop" />
      <Key at="1,2" profile="dish" color="carbon" legend={<Glyph name="drum" />} aria-label="Kick" onPressedChange={(down) => down && drums.play("kick")} />
      <Key at="2,2" profile="dish" color="carbon" legend={<Glyph name="keys" />} aria-label="Keys" onPressedChange={(down) => CHORD.forEach((midi) => (down ? keys.noteOn(midi) : keys.noteOff(midi)))} />
      <Key at="3,2" profile="dish" color="carbon" legend={<Glyph name="wave" />} aria-label="Clap" onPressedChange={(down) => down && drums.play("clap")} />
      <Key at="4,2" profile="dish" color="carbon" legend={<Glyph name="mic" />} aria-label="Voice" onPressedChange={(down) => (down ? voice.noteOn(72) : voice.noteOff(72))} />
      <Key at="1,3" profile="dish" color="carbon" legend={<Glyph name="metronome" />} aria-label="Tempo" />
      <Key at="2,3" profile="dish" color="carbon" legend={<Glyph name="undo" />} aria-label="Undo" />
      <Key at="3,3" profile="dish" color="carbon" legend={<Glyph name="copy" />} aria-label="Copy" />
      <Key at="4,3" profile="dish" color="carbon" legend={<Glyph name="cut" />} aria-label="Cut" />
      <Key at="1,4" span="2x1" profile="dish" color="carbon" legend="shift" />
      <Toggle at="3,4" profile="dish" color="carbon" legend={<Glyph name="headphones" />} tone="mode" aria-label="Cue" />
      <Toggle at="4,4" profile="dish" color="carbon" legend={<Glyph name="mute" />} tone="alert" aria-label="Mute" pressed={muted} onPressedChange={setMuted} />
    </Case>
  )
}
