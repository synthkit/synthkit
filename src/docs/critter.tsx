/* The preview site's guide: a short piece of DNA with a face, drawn on a mono Display in the screen's dots. Our own
   character, made from a few rules rather than a sprite sheet:
   - two strands winding round each other, with base pairs between them as rungs; the strand in front is dim, the one
     behind fainter still, so the face leads, and the helix turns in place;
   - a face that floats in front of it and always looks out at the reader: two eyes, which blink, or close in a smile
     when it's pleased, and a mouth that opens and shuts while it talks;
   - it spins up when it arrives, and hops when it's pleased. */
import * as React from "react"

export const NX = 24, NY = 32

export type Pose = { twist: number; blink?: boolean; talk?: boolean; hop?: boolean; happy?: boolean }

/** The lit pixels for a pose: [x, y, level], level 3 for the face, 2 for the near strand, 1 for the far strand and
 *  the rungs. */
export function pixels({ twist, blink, talk, hop, happy }: Pose): [number, number, number][] {
  /* 0 off, 1 far, 2 near, 3 face; later layers draw over earlier ones */
  const g = new Map<string, number>(), dy = hop ? -1 : 0
  const set = (x: number, y: number, v: number) => { if (x >= 0 && x < NX && y >= 0 && y < NY) g.set(`${x},${y}`, v) }
  const cx = 11.5, amp = 3.1, k = 0.42

  /* the helix, back to front: rungs and the far strand dim, the near strand solid. Each strand is a continuous line,
     joined across rows where it moves more than a pixel. */
  const xs = (y: number, sign: number) => Math.round(cx + sign * Math.sin(y * k + twist) * amp)
  const near = (y: number, sign: number) => sign * Math.cos(y * k + twist) > 0
  for (let y = 1; y < NY - 1; y++) if (y % 2 === 0) {
    const a = xs(y, 1), b = xs(y, -1)
    for (let x = Math.min(a, b) + 1; x < Math.max(a, b); x++) set(x, y, 1)
  }
  for (const pass of [false, true]) for (const sign of [1, -1]) for (let y = 1; y < NY - 1; y++) {
    if (near(y, sign) !== pass) continue
    const x = xs(y, sign), px = y > 1 ? xs(y - 1, sign) : x
    for (let i = Math.min(x, px); i <= Math.max(x, px); i++) set(i, y, pass ? 2 : 1)
  }

  /* the face, in front of everything: a dark outline round each feature, then the feature */
  const ring = (x0: number, y0: number, x1: number, y1: number) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, 0) }
  /* the face is wider than the strand: the eyes sit either side of it, the mouth across it */
  const eyes = [5, 15], ey = 11
  for (const ex of eyes) ring(ex - 1, ey - 1, ex + 4, ey + 4)
  ring(9, talk ? 16 : 17, 14, talk ? 20 : 19)
  for (const ex of eyes) {
    if (blink) for (let x = ex; x < ex + 4; x++) set(x, ey + 2, 3)
    else if (happy) { set(ex, ey + 2, 3); set(ex + 1, ey + 1, 3); set(ex + 2, ey + 1, 3); set(ex + 3, ey + 2, 3) }
    else {
      /* a round eye: white with a dark pupil turned in a little, towards the middle */
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (!((x === 0 || x === 3) && (y === 0 || y === 3))) set(ex + x, ey + y, 3)
      const px = ex < cx ? ex + 2 : ex + 1
      set(px, ey + 1, 0); set(px, ey + 2, 0)
    }
  }
  if (happy) { set(10, 17, 3); set(11, 18, 3); set(12, 18, 3); set(13, 17, 3) }
  else if (talk) { set(11, 17, 3); set(12, 17, 3); set(10, 18, 3); set(13, 18, 3); set(11, 19, 3); set(12, 19, 3) }
  else for (let x = 10; x <= 13; x++) set(x, 18, 3)

  const out: [number, number, number][] = []
  for (const [k, v] of g) {
    if (!v) continue
    const [x, y] = k.split(",").map(Number)
    if (y + dy >= 0) out.push([x, y + dy, v])
  }
  return out
}

/** The creature in a pose, as an SVG in the screen's ink. */
export function Critter({ pose, className }: { pose: Pose; className?: string }) {
  const px = pixels(pose)
  return (
    <svg className={className} viewBox={`-1 -1 ${NX + 2} ${NY + 2}`} preserveAspectRatio="xMidYMid meet" aria-hidden shapeRendering="crispEdges">
      {px.map(([x, y, v]) => <rect key={`${x},${y}`} x={x} y={y} width={0.84} height={0.84} className={v === 3 ? undefined : "sk-mono-dim"} opacity={v === 2 ? 0.55 : v === 1 ? 0.22 : undefined} />)}
    </svg>
  )
}

const still = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches

/** A pose that lives: the helix turns, the eyes blink now and then, the mouth moves while `talking`, and for
 *  `spinUp` ms after it appears the helix turns faster, settling to its idle pace. With reduced motion on, it holds
 *  still. */
export function useCritter({ talking = false, spinUp = 0, happy = false }: { talking?: boolean; spinUp?: number; happy?: boolean }): Pose {
  const [t, setT] = React.useState(0)
  const twist = React.useRef(0)
  const [born] = React.useState(() => performance.now())
  React.useEffect(() => {
    if (still()) return
    const id = setInterval(() => {
      const age = performance.now() - born, k = spinUp > 0 ? Math.max(0, 1 - age / spinUp) : 0
      twist.current += 0.16 + 0.55 * k * k
      setT((n) => n + 1)
    }, 90)
    return () => clearInterval(id)
  }, [])
  if (still()) return { twist: 0.9, happy }
  return {
    twist: twist.current,
    blink: !happy && t % 46 >= 44,
    talk: talking && Math.floor(t / 2) % 2 === 0,
    hop: happy && Math.floor(t / 3) % 2 === 0,
    happy,
  }
}
