/* The layout of each kit as written in code: the short sample printed under its demo. The kit itself is the
   registry file (registry/synthkit/kits/), installed whole with its item. */

/* ---------- synth ---------- */
/** The layout as written in code. */
export const SYNTH_CODE = `const synth = useSynth({ cutoff, resonance: res, level, glide })

<Stage scene="paper">
  <Case aria-label="IN-4 · Synth" material="studio" cols={8} rows={6.75}>
    <Grille at="1,1" span="2x2.25" flush pattern="holes" />
    <Display at="3,1" span="4x1" flush label="IN-4 · Oct 3" value={note}
      status={[{ label: "Rec", tone: "alert", on: rec }, { label: "Play", tone: "ok", on: playing }, { label: "Loop", tone: "attention", on: loop }]} />
    <Pocket at="3,2.25" span="4x1">
      <Key legend={<>1<Glyph name="play" /></>} aria-label="Play" onClick={play} />  {/* 2 Stop, 3 Record, 4 Loop */}
    </Pocket>
    <Dial at="7,1" span="2x2" flush knob="cylinder" cap="ochre" label="Cutoff" value={cutoff} onValueChange={setCutoff} />

    <Dial at="1,3.5" flush knob="cylinder" cap="pewter" label="Level" value={level} onValueChange={setLevel} />
    <Dial at="2,3.5" flush knob="cylinder" label="Res" value={res} onValueChange={setRes} />
    <Fader at="3,3.5" span="4x1" orientation="horizontal" flush label="Glide" value={glide} onValueChange={setGlide} />
    <Pocket at="7,3.5" span="2x1">
      <Key legend="−" aria-label="Octave down" onClick={octaveDown} />
      <Key legend="+" aria-label="Octave up" onClick={octaveUp} />
    </Pocket>

    <Keybed at="1,4.75" keys={8} from="C3" profile="pill" shortcuts held={playingNote}
      onNoteChange={(note, down, midi) => (down ? synth.noteOn(midi) : synth.noteOff(midi))} />
  </Case>
</Stage>`

/* ---------- recorder ---------- */
const RECORDER_LOOP_CODE = `const mix = levels.map((level, i) => (mon && on[i] ? Math.min(100, (level * vol) / 80) : 0))
const { bar, beat } = useGroove({ playing: play, tempo, levels: mix, loop, onEnd: stop })`
const RECORDER_FACE_CODE = `<SynthKit material="studio">
  <Case aria-label="IN-1 · Recorder" finish="brushed" color="fog" cols={8.25} rows={4.5}>
    <Display at="1,1" span="5x1" face="lcd" flush label={\`Bar \${bar}.\${beat} · \${tempo} BPM\`} value={time}
      status={[{ label: "Rec", icon: "record", tone: "alert", on: rec }, { label: "Play", icon: "play", tone: "ok", on: play }, { label: "Loop", icon: "loop", tone: "attention", on: loop }]} />
    <Print at="6.25,1" span="3x1" size="name" text="IN-1" subtitle="Recorder" />

    {levels.map((level, i) => (
      <Fader key={i} at={\`\${1 + i},2.25\`} span="1x2" flush label={\`T\${i + 1}\`} value={level} onValueChange={(v) => setLevel(i, v)} />
    ))}
    <Dial at="5.25,2.25" span="2x2" flush knob="cylinder" cap="ochre" label="Tempo" min={60} max={200} value={tempo} onValueChange={setTempo} />
    <Switch at="7.25,2.25" flush label="Mon" checked={mon} onCheckedChange={setMon} />
    <Dial at="8.25,2.25" flush knob="cylinder" label="Vol" value={vol} onValueChange={setVol} />
    <Grille at="7.25,3.25" span="2x1" flush pattern="holes" />

    <Pocket at="1,4.5" span="4x1">
      {[1, 2, 3, 4].map((n) => <Toggle key={n} legend={String(n)} tone="mode" aria-label={\`Track \${n}\`} pressed={on[n - 1]} onPressedChange={(v) => setTrack(n, v)} />)}
    </Pocket>
    <Pocket at="5.25,4.5" span="4x1">
      <Toggle legend={<Glyph name="record" />} aria-label="Record" tone="alert" shortcut="R" pressed={rec} onPressedChange={setRec} />
      <Toggle legend={<Glyph name="play" />} aria-label="Play" tone="ok" shortcut="Space" pressed={play} onPressedChange={setPlay} />
      <Key legend={<Glyph name="stop" />} aria-label="Stop" onClick={stop} />
      <Toggle legend={<Glyph name="loop" />} aria-label="Loop" tone="attention" pressed={loop} onPressedChange={setLoop} />
    </Pocket>
  </Case>
</SynthKit>`

export const RECORDER_CASE_CODE = `${RECORDER_LOOP_CODE}\n\n${RECORDER_FACE_CODE}`

/** The layout as written in code, on its walnut Stage. */
export const RECORDER_CODE = `${RECORDER_LOOP_CODE}\n\n<Stage scene="walnut">\n${RECORDER_FACE_CODE.replace(/^/gm, "  ")}\n</Stage>`

/* ---------- groovebox ---------- */
/** The layout as written in code. */
export const GROOVEBOX_CODE = `const drums = useDrums({ tune, decay, level })
const now = useSteps({ playing, tempo, onStep: (i, time) => playStep(i, time) })

<Stage scene="concrete">
  <SynthKit material="night">
    <Case aria-label="IN-2 · Groovebox" material="night" cols={17.25} rows={5.75}>
      <Pocket at="1,1" span="1x1">
        <Toggle tone="ok" legend={<Glyph name="play" />} aria-label="Play" pressed={playing} onPressedChange={setPlaying} />
      </Pocket>
      <Display at="2.25,1" span="3.75x1" flush face="vfd" label="IN-2 · Tempo" value={String(tempo)}
        status={[{ label: "Play", tone: "ok", on: playing }]} />
      <Encoder at="6.25,1" flush knob="cylinder" cap="signal" labelAt="bottom" label="Tempo" min={60} max={180} value={tempo} onValueChange={setTempo} />
      <Dial at="7.25,1" flush knob="cylinder" labelAt="bottom" label="Tune" value={tune} onValueChange={setTune} />
      {/* Decay at 8.25, Swing at 9.25: one knob over each step of beat 2 */}
      <Grille at="10.5,1" span="6.5x1" flush pattern="louvres" />
      <Dial at="17.25,1" flush knob="skirt" knobSize="large" labelAt="bottom" label="Master" value={level} onValueChange={setLevel} />

      {[0, 1, 2, 3].map((g) => <Print key={g} at={\`\${2.25 + g * 4},2.25\`} span="4x0.25" text={\`Beat \${g + 1}\`} line="top" ticks />)}
      {STEPS.map((i) => <Lamp key={i} at={\`\${2.5 + i},2.5\`} span="0.5x0.25" tone="attention" on={now === i} />)}

      <Pocket at="1,2.75" span="1x4">
        <Pad legend="Kick" shortcut="z" onPressedChange={(down, v) => down && drums.play("kick", v)} />
        {/* Snare, Hat, Clap */}
      </Pocket>
      <Pocket at="2.25,2.75" span="16x4">
        {TRACKS.flatMap((t) => STEPS.map((i) => (
          <Toggle key={t.drum + i} profile="rubber" indicator="window" aria-label={\`\${t.name} step \${i + 1}\`}
            color={(i >> 2) % 2 ? "carbon" : undefined} pressed={steps[t.drum][i]} onPressedChange={(on) => setStep(t.drum, i, on)} />
        )))}
      </Pocket>
    </Case>
  </SynthKit>
</Stage>`

/* ---------- rubber-synth ---------- */
/** The layout as written in code. */
export const RUBBER_SYNTH_CODE = `const synth = useSynth({ wave, voices: chord && !arp ? 4 : 1, cutoff, resonance: res, envelope: env, decay: 35, glide, bend: 50 + stick.x * 50, mod: Math.abs(stick.y) * 100 })
const drums = useDrums({ level: 60 })
useSteps({ playing: power && (beat || arpRunning), tempo: bpm, onStep: (i, time, len) => { playBeat(i, time); playArp(time, len) } })

<Stage scene="paper">
  <SynthKit finish="matte" color="signal" style={{ "--sk-radius": "12px" }}>
    <Case aria-label="IN-5 · Rubber synth" finish="matte" color="signal" mat cols={17.5} rows={4.25}>
      <Grille at="1,1" span="2x2" shape="round" pattern="rings" flush />
      <Stick at="1,3.25" span="2x2" flush label="Pitch" value={stick} onValueChange={setStick} disabled={!power} />
      <Grille at="16.5,1" span="2x2" shape="round" pattern="rings" flush />
      <Dial at="16.5,3.25" span="2x2" flush knob="fluted" cap="carbon" labelAt="bottom" label="Cutoff" value={cutoff} onValueChange={setCutoff} disabled={!power} />

      <Pocket at="3.25,1.125" span="3x0.75">
        {["Tri", "Sqr", "Saw"].map((w) => <Key key={w} span="1x0.75" profile="rubber" color="carbon" tone="active" legend={w} aria-label={\`Wave \${w}\`} lit={wave === w} onClick={() => setWave(w)} disabled={!power} />)}
      </Pocket>
      <Dial at="6.25,1" flush knob="fluted" labelAt="bottom" label="Res" value={res} onValueChange={setRes} disabled={!power} />
      <Dial at="7.25,1" flush knob="fluted" labelAt="bottom" label="Env" value={env} onValueChange={setEnv} disabled={!power} />
      <Dial at="8.25,1" flush knob="fluted" labelAt="bottom" label="Glide" value={glide} onValueChange={setGlide} disabled={!power} />
      <Dial at="9.25,1" flush knob="fluted" labelAt="bottom" label="Tempo" value={tempo} onValueChange={setTempo} disabled={!power} />
      <Dial at="10.25,1" flush knob="fluted" labelAt="bottom" label="Octave" min={2} max={5} step={1} value={octave} onValueChange={setOctave} disabled={!power} />
      <Pocket at="11.25,1.125" span="4x0.75">
        <Toggle span="1x0.75" profile="rubber" color="carbon" tone="active" legend="Chord" pressed={chord} onPressedChange={setChord} disabled={!power} />
        <Toggle span="1x0.75" profile="rubber" color="carbon" tone="active" legend="Hold" pressed={hold} onPressedChange={setHold} disabled={!power} />
        <Toggle span="1x0.75" profile="rubber" color="carbon" tone="active" legend="Arp" pressed={arp} onPressedChange={setArp} disabled={!power} />
        <Toggle span="1x0.75" profile="rubber" color="carbon" tone="active" legend="Beat" pressed={beat} onPressedChange={setBeat} disabled={!power} />
      </Pocket>
      <Switch at="15.25,1" flush cap="cream" label="Power" labelAt="bottom" checked={power} onCheckedChange={setPower} />

      <Keybed at="3.25,2.25" keys={13} from={\`C\${octave}\`} profile="rubber" indicator="bar" tone="plain" shortcuts held={sounding} disabled={!power}
        onNoteChange={(note, down, midi) => play(midi, down)} />
    </Case>
  </SynthKit>
</Stage>`
