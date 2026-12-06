import * as React from "react"
import { Pad } from "@/components/synthkit/pad"

export function Kick() {
  const [hit, setHit] = React.useState(false)
  return (
    <Pad legend="Kick" lit={hit} onPressedChange={(down) => setHit(down)} />
  )
}
