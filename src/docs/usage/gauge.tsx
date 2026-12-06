import { Gauge } from "@/components/synthkit/gauge"

export function OutputLevel({ level }: { level: number }) {
  // level: the output's level in VU, from a level meter on your audio
  return (
    <Gauge
      value={level}
      label="VU"
      peak={level > 0}
      aria-label="Output level"
    />
  )
}
