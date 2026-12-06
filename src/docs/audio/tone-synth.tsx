import * as React from "react"
import * as Tone from "tone"
import { audioContext } from "@/lib/synthkit"
import { Case } from "@/components/synthkit/case"
import { Keybed } from "@/components/synthkit/keybed"
import { Dial } from "@/components/synthkit/dial"

/* A Keybed and a Dial playing a Tone.js synth. Tone.js uses SynthKit's audio context, so the parts' clicks and the
   synth share one sound output. */

/** 0 to 100 on the Dial, 80 Hz to 16 kHz, evenly by ear. */
const toHz = (value: number) => 80 * 200 ** (value / 100)

type Voice = { synth: Tone.PolySynth; filter: Tone.Filter }

export function ToneSynth() {
  const [cutoff, setCutoff] = React.useState(60)
  const voice = React.useRef<Voice | null>(null)

  /* Made on the first press, because the browser starts audio only after a click or a key. */
  function start(): Voice | null {
    if (voice.current) return voice.current
    const context = audioContext()
    if (!context) return null
    Tone.setContext(context)
    Tone.start() // resumes the context if the browser paused it
    const filter = new Tone.Filter(toHz(cutoff), "lowpass").toDestination()
    const synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "sawtooth" },
      envelope: { attack: 0.01, release: 0.4 },
      volume: -12,
    }).connect(filter)
    voice.current = { synth, filter }
    return voice.current
  }

  React.useEffect(() => () => {
    voice.current?.synth.dispose()
    voice.current?.filter.dispose()
  }, [])

  function play(note: string, down: boolean) {
    const v = start()
    if (!v) return
    if (down) v.synth.triggerAttack(note)
    else v.synth.triggerRelease(note)
  }

  function turn(value: number) {
    setCutoff(value)
    voice.current?.filter.frequency.rampTo(toHz(value), 0.05)
  }

  return (
    <Case cols={9} rows={2} aria-label="Tone.js synth">
      <Keybed
        at="1,1"
        keys={8}
        from="C4"
        shortcuts
        onNoteChange={(note, down) => play(note, down)}
      />
      <Dial
        at="9,1.5"
        flush
        label="Cutoff"
        value={cutoff}
        onValueChange={turn}
      />
    </Case>
  )
}
