import * as React from "react"
import { Switch } from "@/components/synthkit/switch"

export function Power() {
  const [on, setOn] = React.useState(true)
  return <Switch label="Power" checked={on} onCheckedChange={setOn} />
}
