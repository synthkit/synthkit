import * as React from "react"
import { Case } from "@/components/synthkit/case"
import { Gauge } from "@/components/synthkit/gauge"
import { Dial } from "@/components/synthkit/dial"
import { Toggle } from "@/components/synthkit/key"
import { Glyph } from "@/lib/glyphs"
import USAGE from "@docs/usage/gauge.tsx?raw"
import { ComponentPage } from "@docs/part-page"
import { useGroove, hitsAt } from "@/components/synthkit/kits/groove"

/** Follows a level: jumps up to each hit and falls back over about a third of a second, as a VU meter reads. */
function useFollow(hit: number, step: number) {
  const [level, setLevel] = React.useState(0)
  const cur = React.useRef(0)
  React.useEffect(() => {
    cur.current = Math.max(cur.current, hit)
    let raf = 0, last = performance.now()
    const fall = (t: number) => {
      cur.current *= Math.exp(-(t - last) / 220); last = t
      setLevel(cur.current)
      if (cur.current > 0.002) raf = requestAnimationFrame(fall)
    }
    raf = requestAnimationFrame(fall)
    return () => cancelAnimationFrame(raf)
  }, [step])
  return level
}
/** A level in VU, where 1 is 0 VU. Silence rests the needle on its stop. */
const toVU = (x: number) => (x > 0.001 ? 20 * Math.log10(x) : -60)

/** One track's gauge. It keeps its own level, so only it redraws as the needle falls back. */
function Track({ at, label, hit, step }: { at: `${number},${number}`; label: string; hit: number; step: number }) {
  const vu = toVU(useFollow(hit, step))
  return <Gauge at={at} span="2x2" value={vu} label={label} peak={vu > 0} aria-label={`${label} level`} />
}

/* The lead demo plays: the key runs the docs' loop, and two gauges read it, one the drums and one the synths (bass,
   chords and lead together). Level is the whole mix's volume: at 0 the loop is silent and the needles rest; past
   0 VU they reach the red and the peak lamps light. */
function Levels() {
  const [playing, setPlaying] = React.useState(false)
  const [level, setLevel] = React.useState(70)
  const { step } = useGroove({ playing, levels: [level, level, level, level] })
  const [drums, bass, chords, lead] = hitsAt(step)
  const gain = (level / 70) * 0.9
  return (
    <Case cols={6} rows={2} bed="none" aria-label="Levels">
      <Track at="1,1" label="Drums" hit={drums * gain} step={step} />
      <Track at="3,1" label="Synths" hit={Math.max(bass, chords, lead) * gain} step={step} />
      <Dial at="5.5,1" flush knob="disc" label="Level" value={level} onValueChange={setLevel} />
      <Toggle at="5.5,2" flush legend={<Glyph name="play" />} aria-label="Play" pressed={playing} onPressedChange={setPlaying} />
    </Case>
  )
}

const LEVELS_CODE = `// Follows a level: jumps up to each hit, falls back over about a third of a second
function useFollow(hit, step) {
  const [level, setLevel] = React.useState(0)
  const cur = React.useRef(0)
  React.useEffect(() => {
    cur.current = Math.max(cur.current, hit)
    let raf = 0, last = performance.now()
    const fall = (t) => {
      cur.current *= Math.exp(-(t - last) / 220); last = t
      setLevel(cur.current)
      if (cur.current > 0.002) raf = requestAnimationFrame(fall)
    }
    raf = requestAnimationFrame(fall)
    return () => cancelAnimationFrame(raf)
  }, [step])
  return level
}
// A level in VU, where 1 is 0 VU. Silence rests the needle on its stop.
const toVU = (x) => (x > 0.001 ? 20 * Math.log10(x) : -60)

function Track({ at, label, hit, step }) {
  const vu = toVU(useFollow(hit, step))
  return <Gauge at={at} span="2x2" value={vu} label={label} peak={vu > 0} />
}

function Levels() {
  const [playing, setPlaying] = React.useState(false)
  const [level, setLevel] = React.useState(70)
  // your sequencer: the step that sounds now, and how hard each track plays on it (0 to 1).
  // Level is the volume of the whole mix, so at 0 it is silent and the needles rest.
  const { step } = useGroove({ playing, levels: [level, level, level, level] })
  const [drums, bass, chords, lead] = hitsAt(step)
  const gain = (level / 70) * 0.9
  return (
    <Case cols={6} rows={2} bed="none">
      <Track at="1,1" label="Drums" hit={drums * gain} step={step} />
      <Track at="3,1" label="Synths" hit={Math.max(bass, chords, lead) * gain} step={step} />
      <Dial at="5.5,1" flush knob="disc" label="Level" value={level} onValueChange={setLevel} />
      <Toggle at="5.5,2" flush legend={<Glyph name="play" />} aria-label="Play" pressed={playing} onPressedChange={setPlaying} />
    </Case>
  )
}`

export const GaugePage = () => ComponentPage({
  use: [
    "Use it to read a level by eye, such as a track's or the output's, as on a mixer or a tape machine.",
    "A needle shows how a level moves better than a figure does.",
    "For a level as a row of lights, use a Lamp ladder. For a value in numbers, use a Display.",
  ],
  anatomy: [
    ["Body", "The base the window is set into, in the part's material."],
    ["Card", "The printed face under the glass, light or dark, a little lighter toward the sun, with a faint sheen on the glass."],
    ["Scale", "Marks along an arc, a fine line under them, and a red band with red figures from the zone to the top end."],
    ["Needle", "A fine line from a pivot placed so the scale and name sit centred in the window. In a wide window the pivot is below the lower edge, out of sight; in a square one it is inside, under a small cap. The needle moves on the shared spring, and its shadow on the card falls away from the sun."],
    ["Peak lamp", "A small lamp in the card's top right corner, lit in the alert tone by `peak`."],
  ],
  spans: ["2x1", "2x1 or larger. 2x2 gives the scale more room, and 4x2 makes a large meter."],
  title: "Gauge", lede: "A Gauge is a needle meter. A needle swings across a printed scale to show a level, in VU by default.",
  builtOn: "role=meter", install: "gauge",
  usage: { file: "output-level.tsx", code: USAGE },
  main: { minH: 260, node: <Levels />, code: LEVELS_CODE },
  play: "Press play, then turn Level, the volume of the whole loop. One needle follows the drums and one the synths; turned right down the loop is silent and both rest, and past 0 VU they reach the red and the peak lamps light.",
  examples: [
    { title: "Scale", text: "Use `scale` for what is printed. `vu`, the default, runs from −20 to +3 VU, each mark where its level falls, and `value` is in VU. Give your own marks to print them evenly from `min` to `max` (0 to 100 by default), with a short tick between each pair.", node: <><Gauge value={-3} label="VU" />
<Gauge value={60} scale={[0, 25, 50, 75, 100]} label="Signal" /></> },
    { title: "Zone", text: "Use `zone` for where the red band starts, in the scale's own values. It is 0 on the vu scale and none on your own.", node: <><Gauge value={88} scale={[0, 20, 40, 60, 80, 100]} zone={80} label="Load" /></> },
    { title: "Peak", text: "Use `peak` to light the lamp in the card's corner. It never lights by itself: set it from the level, such as while it is over 0 VU.", node: <><Gauge value={-6} label="L" />
<Gauge value={2} label="R" peak /></> },
    { title: "Glass", text: "Use `glass` for the card: `light`, printed in black (the default), or `dark`, printed in white.", node: <><Gauge value={-5} label="VU" />
<Gauge value={-5} label="VU" glass="dark" /></> },
    { title: "Pointer", text: "Use `pointerColor` for the needle's colour, from the palette. It is the print's colour by default.", node: <><Gauge value={-1} label="VU" pointerColor="signal" /></> },
  ],
  part: "Gauge",
  behaviour: "Its needle swings to each new value on the shared spring. You can't move it by hand, and it makes no sound. For a needle that reads like a VU meter, give it a level that falls back slowly, over about a third of a second.",
  a11y: [
    "Read as a meter, named by `aria-label` (Level by default), with its value.",
    "On the vu scale a screen reader hears the value in VU. Give `valueText` for anything else, such as \"60%\".",
    "It never takes focus.",
  ],
  related: ["lamp", "meter", "slide-rule"],
})
