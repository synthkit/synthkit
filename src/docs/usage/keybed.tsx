import * as React from "react"
import { Keybed } from "@/components/synthkit/keybed"

export function Keyboard() {
  const [note, setNote] = React.useState("")
  return (
    <Keybed
      keys={8}
      from="C3"
      held={note ? [note] : []}
      onNoteChange={(name, down) => setNote(down ? name : "")}
    />
  )
}
