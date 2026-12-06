import * as React from "react"
import { DiscPlayer } from "@/components/synthkit/disc-player"

export function Jukebox() {
  const [playing, setPlaying] = React.useState(false)
  return <DiscPlayer playing={playing} onPlayingChange={setPlaying} />
}
