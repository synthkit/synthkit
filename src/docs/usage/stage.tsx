import { Case } from "@/components/synthkit/case"
import { Key } from "@/components/synthkit/key"
import { Stage } from "@/components/synthkit/stage"

export function ProductShot() {
  return (
    <Stage scene="concrete">
      <Case cols={2} rows={1} aria-label="Transport">
        <Key legend="play" />
        <Key legend="stop" />
      </Case>
    </Stage>
  )
}
