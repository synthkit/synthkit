import * as React from "react"
import { Display } from "@/components/synthkit/display"

export function TempoReadout() {
  const [bpm] = React.useState(120)
  const [recording] = React.useState(false)
  return (
    <Display
      label="Tempo"
      value={String(bpm)}
      unit="BPM"
      status={[{ label: "Rec", tone: "alert", on: recording }]}
    />
  )
}
