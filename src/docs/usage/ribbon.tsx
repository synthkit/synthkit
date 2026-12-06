import * as React from "react"
import { Ribbon } from "@/components/synthkit/ribbon"

export function PitchStrip() {
  const [bend, setBend] = React.useState(50)
  return (
    <Ribbon
      label="Pitch"
      spring
      value={bend}
      onValueChange={setBend}
    />
  )
}
