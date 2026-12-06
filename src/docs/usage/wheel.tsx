import * as React from "react"
import { Wheel } from "@/components/synthkit/wheel"

export function ModWheel() {
  const [mod, setMod] = React.useState(30)
  return <Wheel label="Mod" value={mod} onValueChange={setMod} />
}
