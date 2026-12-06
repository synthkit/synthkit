import * as React from "react"
import { Toggle } from "@/components/synthkit/key"

export function Record() {
  const [recording, setRecording] = React.useState(false)
  return (
    <Toggle
      legend="rec"
      tone="alert"
      pressed={recording}
      onPressedChange={setRecording}
    />
  )
}
