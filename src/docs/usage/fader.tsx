import * as React from "react"
import { Fader } from "@/components/synthkit/fader"

export function Level() {
  const [level, setLevel] = React.useState(70)
  return <Fader label="Level" value={level} onValueChange={setLevel} />
}
