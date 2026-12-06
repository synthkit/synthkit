import { Case } from "@/components/synthkit/case"
import { Display } from "@/components/synthkit/display"
import { Key } from "@/components/synthkit/key"

export function Channel() {
  return (
    <Case cols={4} rows={2} aria-label="Channel">
      <Display
        at="1,1"
        span="4x1"
        label="Level"
        value="72"
      />
      <Key at="1,2" legend="A" />
      <Key at="2,2" legend="B" />
    </Case>
  )
}
