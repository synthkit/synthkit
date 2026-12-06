import { Case } from "@/components/synthkit/case"
import { Jack } from "@/components/synthkit/jack"

export function Outputs() {
  return (
    <Case cols={2} rows={1} aria-label="Outputs">
      <Jack at="1,1" label="Out" />
      <Jack at="2,1" label="Phones" />
    </Case>
  )
}
