import { Blank } from "@/components/synthkit/blank"
import { Case } from "@/components/synthkit/case"
import { Key } from "@/components/synthkit/key"

export function Panel() {
  return (
    <Case cols={3} rows={1} aria-label="Panel">
      <Key legend="play" />
      <Blank span="2x1" screws />
    </Case>
  )
}
