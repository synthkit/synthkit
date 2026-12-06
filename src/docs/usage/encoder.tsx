import * as React from "react"
import { Encoder } from "@/components/synthkit/encoder"

export function Bearing() {
  const [degrees, setDegrees] = React.useState(45)
  return (
    <Encoder
      label="Bearing"
      min={0}
      max={360}
      step={15}
      unit="°"
      ticks
      value={degrees}
      onValueChange={setDegrees}
    />
  )
}
