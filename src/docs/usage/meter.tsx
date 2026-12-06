import * as React from "react"
import { Meter } from "@/components/synthkit/meter"

export function ExportProgress() {
  const [progress, setProgress] = React.useState(0)
  React.useEffect(() => {
    const step = () => setProgress((p) => (p >= 100 ? 0 : p + 5))
    const id = setInterval(step, 200)
    return () => clearInterval(id)
  }, [])
  return <Meter label="Exporting" value={progress} />
}
