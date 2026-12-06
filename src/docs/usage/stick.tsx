import * as React from "react"
import { Stick, type StickValue } from "@/components/synthkit/stick"

export function XY() {
  const [xy, setXY] = React.useState<StickValue>({ x: 0, y: 0 })
  return <Stick label="XY" value={xy} onValueChange={setXY} />
}
