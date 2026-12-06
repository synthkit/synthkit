import * as React from "react"
import { Selector } from "@/components/synthkit/selector"

export function WaveSelector() {
  const [wave, setWave] = React.useState("Square")
  return (
    <Selector
      label="Wave"
      options={["Sine", "Square", "Saw"]}
      value={wave}
      onValueChange={setWave}
    />
  )
}
