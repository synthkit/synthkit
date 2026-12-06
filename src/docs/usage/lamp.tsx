import * as React from "react"
import { Case } from "@/components/synthkit/case"
import { Lamp } from "@/components/synthkit/lamp"
import { Toggle } from "@/components/synthkit/key"

export function RecLight() {
  const [rec, setRec] = React.useState(false)
  return (
    <Case cols={2.5} rows={1} bed="none" aria-label="Recorder">
      <Toggle at="1,1" legend="rec" pressed={rec} onPressedChange={setRec} />
      <Lamp
        at="2.25,1.375"
        span="1x0.25"
        label="Rec"
        tone="alert"
        on={rec}
      />
    </Case>
  )
}
