import * as React from "react"
import { SlideRule } from "@/components/synthkit/slide-rule"

export function Tuning() {
  const [position] = React.useState(60)
  return (
    <SlideRule
      bands={[{ label: "Hz", marks: [55, 110, 220, 440, 880, 1760] }]}
      value={position}
      valueText="440 Hz"
    />
  )
}
