import { Case } from "@/components/synthkit/case"
import { Grille } from "@/components/synthkit/grille"
import { Key } from "@/components/synthkit/key"

export function Speaker() {
  return (
    <Case cols={3} rows={2} aria-label="Speaker">
      <Grille span="2x2" pattern="rings" shape="round" />
      <Key legend="on" />
    </Case>
  )
}
