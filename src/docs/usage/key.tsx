import * as React from "react"
import { Key } from "@/components/synthkit/key"

export function TapTempo() {
  const [taps, setTaps] = React.useState(0)
  return (
    <Key
      legend={String(taps)}
      aria-label="Tap"
      shortcut="T"
      onClick={() => setTaps((n) => n + 1)}
    />
  )
}
