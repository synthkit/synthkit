import * as React from "react"
import { Case } from "@/components/synthkit/case"
import { Keybed } from "@/components/synthkit/keybed"
import { Dial } from "@/components/synthkit/dial"
import { Button } from "@/components/synthkit/button"

/* A Keybed and a Dial that send MIDI out of the browser, with the Web MIDI API and no library. */
const CHANNEL = 0 // MIDI channel 1
const VELOCITY = 100
const CUTOFF_CC = 74 // the controller number most synths use for filter cutoff

type Status = "idle" | "asking" | "ready" | "refused" | "unsupported"

export function MidiController() {
  const [status, setStatus] = React.useState<Status>("idle")
  const [outputs, setOutputs] = React.useState<MIDIOutput[]>([])
  const [outputId, setOutputId] = React.useState("")
  const [cutoff, setCutoff] = React.useState(64)
  const access = React.useRef<MIDIAccess | null>(null)

  React.useEffect(() => {
    if (!("requestMIDIAccess" in navigator)) setStatus("unsupported")
    return () => { if (access.current) access.current.onstatechange = null }
  }, [])

  const output = outputs.find((o) => o.id === outputId)
  const send = (bytes: number[]) => output?.send(bytes)

  async function connect() {
    setStatus("asking")
    try {
      const midi = await navigator.requestMIDIAccess()
      access.current = midi
      const list = () => {
        const all = [...midi.outputs.values()]
        setOutputs(all)
        setOutputId((id) => (all.some((o) => o.id === id) ? id : all[0]?.id ?? ""))
      }
      list()
      midi.onstatechange = list
      setStatus("ready")
    } catch {
      setStatus("refused")
    }
  }

  function turn(value: number) {
    setCutoff(value)
    send([0xb0 | CHANNEL, CUTOFF_CC, value])
  }

  return (
    <div className="flex flex-col items-center gap-5">
      <Case cols={9} rows={2} aria-label="MIDI controller">
        <Keybed
          at="1,1"
          keys={8}
          from="C4"
          shortcuts
          onNoteChange={(note, down, midi) =>
            send(down ? [0x90 | CHANNEL, midi, VELOCITY] : [0x80 | CHANNEL, midi, 0])
          }
        />
        <Dial
          at="9,1.5"
          flush
          label="Cutoff"
          min={0}
          max={127}
          value={cutoff}
          onValueChange={turn}
        />
      </Case>
      <div className="flex items-center gap-3">
        <Button
          tone="ok"
          active={status === "ready"}
          disabled={status === "unsupported"}
          onClick={connect}
        >
          Connect
        </Button>
        {status === "ready" && outputs.length > 0 && (
          <select
            aria-label="MIDI output"
            value={outputId}
            onChange={(e) => setOutputId(e.target.value)}
            className="rounded-md border px-2 py-1 text-sm"
          >
            {outputs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        )}
      </div>
      <p role="status" className="m-0 max-w-[44ch] text-center text-sm">{MESSAGE[status](outputs.length)}</p>
    </div>
  )
}

const MESSAGE: Record<Status, (outputs: number) => string> = {
  idle: () => "Press Connect. The browser asks to use your MIDI devices.",
  asking: () => "Waiting for the browser.",
  ready: (n) =>
    n ? "Connected. Play the keys and turn the Dial." : "No MIDI outputs. Plug in a device or start a virtual port, and it appears here.",
  refused: () => "MIDI access was refused. Allow it in the site settings, then press Connect again.",
  unsupported: () => "This browser has no Web MIDI. Safari doesn't support it, so open this page in Chrome, Edge or Firefox.",
}
