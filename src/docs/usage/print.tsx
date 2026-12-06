import { Case } from "@/components/synthkit/case"
import { Dial } from "@/components/synthkit/dial"
import { Print } from "@/components/synthkit/print"

export function NamePlate() {
  return (
    <Case cols={3.5} rows={2.75} bed="none" aria-label="Filter">
      <Print
        at="1,1"
        span="3.5x1"
        size="name"
        text="IN-4"
        subtitle="Synth"
      />
      <Print
        at="1,2"
        span="3.5x1.75"
        line="box"
        text="Low pass"
      />
      <Dial at="1.25,2.5" flush label="Cut" />
      <Dial at="2.25,2.5" flush label="Res" />
      <Dial at="3.25,2.5" flush label="Env" />
    </Case>
  )
}
