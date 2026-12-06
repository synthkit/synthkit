import * as React from "react"
import { Dial } from "@/components/synthkit/dial"

export function Tempo() {
  const [bpm, setBpm] = React.useState(120)
  return (
    <Dial
      label="Tempo"
      min={60}
      max={200}
      value={bpm}
      onValueChange={setBpm}
    />
  )
}
