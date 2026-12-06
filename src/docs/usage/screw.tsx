import { Case } from "@/components/synthkit/case"
import { Screw } from "@/components/synthkit/screw"

export function ScrewedPanel() {
  return (
    <Case cols={3} rows={1} bed="none" aria-label="Panel">
      <Screw at="1,1" drive="cross" />
      <Screw at="3,1" drive="cross" />
    </Case>
  )
}
