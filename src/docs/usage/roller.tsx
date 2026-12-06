import * as React from "react"
import { Roller } from "@/components/synthkit/roller"

export function Format() {
  const [format, setFormat] = React.useState("WAV")
  return (
    <Roller
      label="Format"
      options={["WAV", "AIFF", "FLAC"]}
      value={format}
      onValueChange={setFormat}
    />
  )
}
