import * as React from "react"
import { Segmented } from "@/components/synthkit/segmented"

export function Bank() {
  const [bank, setBank] = React.useState("A")
  return (
    <Segmented
      aria-label="Bank"
      options={["A", "B", "C"]}
      value={bank}
      onValueChange={setBank}
    />
  )
}
