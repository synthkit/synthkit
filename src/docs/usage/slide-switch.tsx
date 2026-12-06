import * as React from "react"
import { SlideSwitch } from "@/components/synthkit/slide-switch"

export function Range() {
  const [range, setRange] = React.useState("Mid")
  return (
    <SlideSwitch
      label="Range"
      options={["Lo", "Mid", "Hi"]}
      value={range}
      onValueChange={setRange}
    />
  )
}
