import * as React from "react"
import { Button } from "@/components/synthkit/button"

export function SavePreset() {
  const [saved, setSaved] = React.useState(false)
  return (
    <Button tone="ok" active={saved} onClick={() => setSaved(true)}>
      Save
    </Button>
  )
}
