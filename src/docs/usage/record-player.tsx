import * as React from "react"
import { RecordPlayer } from "@/components/synthkit/record-player"

export function Deck() {
  const [playing, setPlaying] = React.useState(false)
  return <RecordPlayer playing={playing} onPlayingChange={setPlaying} />
}
