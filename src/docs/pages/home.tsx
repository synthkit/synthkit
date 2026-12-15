/* The home page: the claim and the IN-5 to play, a grid of the parts running, one instrument to recolour, refinish
   and relight, how to build with an agent, every part by name in a band, and the footer. Every part on it is live. */
import * as React from "react"
import { Maximize2, X } from "lucide-react"
import { FooterLinks } from "@docs/shell"
import { SynthKit, COLORS, FINISHES, audioContext, shadeOf, type Color, type Finish, type Material } from "@/lib/synthkit"
import { Glyph } from "@/lib/glyphs"
import { Case } from "@/components/synthkit/case"
import { DiscPlayer } from "@/components/synthkit/disc-player"
import { Jack } from "@/components/synthkit/jack"
import { Button } from "@/components/synthkit/button"
import { Roller } from "@/components/synthkit/roller"
import { SlideSwitch } from "@/components/synthkit/slide-switch"
import { Segmented } from "@/components/synthkit/segmented"
import { RecordPlayer } from "@/components/synthkit/record-player"
import { Lamp } from "@/components/synthkit/lamp"
import { SlideRule } from "@/components/synthkit/slide-rule"
import { Screw } from "@/components/synthkit/screw"
import { Print } from "@/components/synthkit/print"
import { Blank } from "@/components/synthkit/blank"
import { Stage } from "@/components/synthkit/stage"
import { useSynth } from "@/lib/sounds"
import { Ribbon } from "@/components/synthkit/ribbon"
import { Key, Toggle } from "@/components/synthkit/key"
import { Dial } from "@/components/synthkit/dial"
import { Fader } from "@/components/synthkit/fader"
import { Pad } from "@/components/synthkit/pad"
import { Display } from "@/components/synthkit/display"
import { Keybed } from "@/components/synthkit/keybed"
import { Encoder } from "@/components/synthkit/encoder"
import { Selector } from "@/components/synthkit/selector"
import { Gauge } from "@/components/synthkit/gauge"
import { Stick } from "@/components/synthkit/stick"
import { Wheel } from "@/components/synthkit/wheel"
import { Grille } from "@/components/synthkit/grille"
import { Switch } from "@/components/synthkit/switch"
import { Meter } from "@/components/synthkit/meter"
import { RubberSynth } from "@/components/synthkit/kits/rubber-synth"
import "./home.css"
import { SETUP, SETUP_EXAMPLE } from "@docs/setup"

/* the hero's instrument: the IN-5, with its scene and its typing shortcuts off so the page stays still and quiet */
const Hero = RubberSynth as React.ComponentType<{ scene?: null; sun?: number; shortcuts?: boolean }>
const Unit = ({ m, cols = 2, rows = 2, color, bare, children }: { m: Material; cols?: number; rows?: number; color?: Color; bare?: boolean; children: React.ReactNode }) => <Case material={m} color={color} bed={bare ? "none" : undefined} cols={cols} rows={rows}>{children}</Case>
type Part = { id: string; name: string; tone: string; wide?: boolean; live: React.ReactNode }
const GREEN = "#3fae5a", OCHRE = "#de9a16", SIGNAL = "#f0551f", BLUE = "#4f8df0", VIOLET = "#a777ee"
/* a made-up level, as if a beat were playing: a hit every half second that dies away, the same for every reader of it,
   so the Gauge and the Meter move together. It holds still for reduced motion. */
const AMPS = [1, 0.45, 0.8, 0.6, 0.95, 0.4, 0.7, 0.85]
const levelAt = (t: number) => { const n = Math.floor(t / 480), into = t % 480; return 0.18 + 0.74 * AMPS[n % AMPS.length] * Math.exp(-into / 210) + 0.04 * Math.sin(t / 130) }
/* Whether the stretch of page a moving specimen sits in is on screen. Off screen, the made-up level holds still, so the
   page does no work for what nobody can see. Only pictures pause: nothing that makes a sound listens to this. */
const InView = React.createContext(true)
/** A block that tells the moving specimens inside it whether it is on screen. */
function Seen({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [on, setOn] = React.useState(false)
  React.useEffect(() => { const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "200px" }); io.observe(ref.current!); return () => io.disconnect() }, [])
  return <div ref={ref} {...props}><InView.Provider value={on}>{children}</InView.Provider></div>
}
function useLevel() {
  const on = React.useContext(InView)
  const [v, setV] = React.useState(0.5)
  React.useEffect(() => {
    if (!on || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const id = setInterval(() => setV(levelAt(performance.now())), 50)
    return () => clearInterval(id)
  }, [on])
  return v
}
const LiveGauge = () => { const v = useLevel(); return <Gauge at="1,1" span="2x2" value={-16 + v * 19} peak={v > 0.86} label="VU" aria-label="Level" valueText="moving with the beat" /> }
const LiveMeter = () => { const v = useLevel(); return <Meter at="1,1" span="2x1" label="Level" value={Math.round(v * 100)} readout={false} /> }
const PARTS: Part[] = [
  { id: "key", name: "Key", tone: GREEN, live: <Unit m="studio">
      <Key at="1,1" legend={<Glyph name="play" />} aria-label="Play" tone="ok" /><Key at="2,1" legend={<Glyph name="stop" />} aria-label="Stop" />
      <Toggle at="1,2" legend={<Glyph name="record" />} aria-label="Record" tone="alert" defaultPressed /><Key at="2,2" legend={<Glyph name="loop" />} aria-label="Loop" /></Unit> },
  { id: "dial", name: "Dial", tone: OCHRE, live: <Unit m="office"><Dial at="1,1" span="2x2" knob="cylinder" cap="ochre" label="Cutoff" defaultValue={64} /></Unit> },
  { id: "fader", name: "Fader", tone: SIGNAL, live: <Unit m="alloy"><Fader at="1,1" span="1x2" cap="signal" defaultValue={70} label="A" /><Fader at="2,1" span="1x2" defaultValue={35} label="B" /></Unit> },
  { id: "pad", name: "Pad", tone: BLUE, live: <Unit m="night" color="carbon">
      <Pad at="1,1" legend="Kick" tone="attention" /><Pad at="2,1" legend="Snare" /><Pad at="1,2" legend="Hat" /><Pad at="2,2" legend="Clap" tone="mode" /></Unit> },
  { id: "display", name: "Display", tone: OCHRE, wide: true, live: <Unit m="night" cols={4} rows={2}><Display at="1,1" span="4x2" face="vector" scene="transport" /></Unit> },
  { id: "selector", name: "Selector", tone: GREEN, live: <Unit m="lathe"><Selector at="1,1" span="2x2" label="Wave" options={["Sin", "Tri", "Saw", "Sqr"]} defaultValue="Saw" /></Unit> },
  { id: "encoder", name: "Encoder", tone: BLUE, live: <Unit m="night"><Encoder at="1,1" span="2x2" label="Data" ticks defaultValue={45} /></Unit> },
  { id: "gauge", name: "Gauge", tone: SIGNAL, live: <Unit m="studio" bare><LiveGauge /></Unit> },
  { id: "keybed", name: "Keybed", tone: VIOLET, wide: true, live: <Unit m="studio" cols={8} rows={3}><Keybed at="1,1" rows={3} keys={13} from="C3" /></Unit> },
  { id: "stick", name: "Stick", tone: BLUE, live: <Unit m="field" color="cobalt"><Stick at="1,1" span="2x2" label="XY" /></Unit> },
  { id: "wheel", name: "Wheel", tone: VIOLET, live: <Unit m="night" color="navy"><Wheel at="1,1" span="1x2" label="Pitch" defaultValue={50} /><Wheel at="2,1" span="1x2" label="Mod" spring /></Unit> },
  { id: "grille", name: "Grille", tone: OCHRE, live: <Unit m="office" bare><Grille at="1,1" span="2x2" pattern="rings" shape="round" flush /></Unit> },
  { id: "switch", name: "Switch", tone: SIGNAL, live: <Unit m="studio" rows={1}><Switch at="1,1" label="Power" defaultChecked /><Switch at="2,1" label="Sync" /></Unit> },
  { id: "meter", name: "Meter", tone: SIGNAL, live: <Unit m="night" rows={1} bare><LiveMeter /></Unit> },
  { id: "disc-player", name: "Disc player", tone: OCHRE, live: <Unit m="office"><DiscPlayer at="1,1" span="2x2" label="Disc" /></Unit> },
  { id: "ribbon", name: "Ribbon", tone: GREEN, live: <Unit m="field" color="fern" rows={1}><Ribbon at="1,1" span="2x1" label="Mod" defaultValue={60} tone="ok" /></Unit> },
]
/* Draws what it holds a little later: when the page next has nothing to do, one at a time, or at once if it comes
   near the window first. The parts further down the page are each a small job; done together as the page opens they
   hold up the first scroll or tap on a slow phone. Until then its place is kept and empty, which is also how it is in
   the page's HTML. */
const waiting: (() => void)[] = []
let pumping = false
const idle = (f: () => void) => { if (typeof requestIdleCallback === "function") requestIdleCallback(f, { timeout: 400 }); else setTimeout(f, 60) }
const pump = () => { const next = waiting.shift(); if (!next) { pumping = false; return } next(); idle(pump) }
/** Whether it is time yet, for the thing whose place `mark` is. */
function useLater(mark: React.RefObject<HTMLElement | null>) {
  const [on, setOn] = React.useState(false)
  React.useEffect(() => {
    if (on) return
    const show = () => setOn(true)
    waiting.push(show)
    if (!pumping) { pumping = true; idle(pump) }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) show() }, { rootMargin: "300px" })
    io.observe(mark.current!)
    return () => { io.disconnect(); const i = waiting.indexOf(show); if (i >= 0) waiting.splice(i, 1) }
  }, [on])
  return on
}
function Later({ children }: { children: React.ReactNode }) {
  const mark = React.useRef<HTMLSpanElement>(null)
  return useLater(mark) ? <>{children}</> : <span ref={mark} style={{ position: "absolute", inset: 0 }} />
}
/* scales what it holds to fit its cell, so every part sits in its cell with the same margin. The scale is measured, so
   until it has been (in the page's HTML, before any code has run) what it holds is kept out of sight, at its place:
   a part is never shown at the wrong size. */
function Fit({ pad = 40, max = 1.25, children }: { pad?: number; max?: number; children: React.ReactNode }) {
  const box = React.useRef<HTMLDivElement>(null), inner = React.useRef<HTMLDivElement>(null)
  const [s, setS] = React.useState<number>()
  React.useLayoutEffect(() => {
    const b = box.current!, n = inner.current!
    const ro = new ResizeObserver(() => { if (n.offsetWidth) setS(Math.min(max, (b.clientWidth - pad * 2) / n.offsetWidth, (b.clientHeight - pad * 2) / n.offsetHeight)) })
    ro.observe(b); ro.observe(n); return () => ro.disconnect()
  }, [pad, max])
  return <div className="g-fit" ref={box}><div ref={inner} style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%,-50%) scale(${s ?? 1})`, width: "max-content", visibility: s === undefined ? "hidden" : undefined }}>{children}</div></div>
}
/* a chevron for the outlined buttons: down for a jump within the page, right for a link that leaves it */
const Chev = ({ down }: { down?: boolean }) => <svg className="ch-chev" data-down={down || undefined} width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4.5 2.5 8 6l-3.5 3.5" /></svg>
/* the two buttons: filled for the one main action, which carries no chevron, and outlined for the rest, where a
   right chevron means the link leaves the page and a down chevron means it jumps. Each comes large or small. */
/* `at` says which one was pressed, for the page's click counts */
const Go = ({ small, at }: { small?: boolean; at: string }) => <a className={`bt bt-fill${small ? " bt-s" : ""}`} href="/docs/installation" data-umami-event="Get started" data-umami-event-at={at}>Get started</a>
export const SHAPE = { ["--sk-radius" as string]: "10px", ["--sk-frame" as string]: "15px" }
const ALL_COLORS = Object.keys(COLORS) as Color[], ALL_FINISHES = Object.keys(FINISHES) as Finish[]

/* a sample of the real surface, small: a bare case in that colour and finish */
const Chip = ({ color, finish, wide }: { color: Color; finish: Finish; wide?: boolean }) => <span className="dt-chip" inert><SynthKit sun={315}><Case color={color} finish={finish} bed="none" cols={wide ? 2 : 1} rows={1} /></SynthKit></span>
/* the demo synth: a display across the top, a gold dial, a fin-knob selector
   for the wave, four keys to press, and a slider along the foot. One colour and one finish for all of it. */
function DemoSynth({ color, finish }: { color: Color; finish: Finish }) {
  /* the keyboard plays the synth voice, so there is something obvious to press */
  const synth = useSynth({ wave: "saw", cutoff: 58, release: 40 })
  return (
    <Case color={color} finish={finish} cols={10} rows={5}>
      <Display at="1,1" span="6x2" face="vector" scene="transport" />
      <Dial at="7,1" span="2x2" knob="cylinder" cap="ochre" label="Tone" defaultValue={62} />
      <Selector at="9,1" span="2x2" knob="fin" label="Wave" options={["Sin", "Tri", "Saw", "Sqr"]} defaultValue="Saw" />
      <Fader at="1,3" span="6x1" orientation="horizontal" cap="signal" label="Level" defaultValue={64} />
      <Key at="7,3" legend={<Glyph name="play" />} aria-label="Play" tone="ok" /><Key at="8,3" legend={<Glyph name="stop" />} aria-label="Stop" />
      <Toggle at="9,3" legend={<Glyph name="record" />} aria-label="Record" tone="alert" defaultPressed /><Key at="10,3" legend={<Glyph name="loop" />} aria-label="Loop" />
      <Keybed at="1,4" rows={2} keys={10} from="C3" onNoteChange={(_, down, midi) => (down ? synth.noteOn(midi) : synth.noteOff(midi))} />
    </Case>
  )
}

/* a sun that follows where it is aimed on a spring: it lags, eases in and settles without passing the mark, and stays
   where it was left */
function useSprungSun(start = 315) {
  const [sun, setSun] = React.useState(start)
  const st = React.useRef({ a: start, v: 0, target: start, raf: 0, last: 0 })
  const aim = React.useCallback((to: number) => {
    const s = st.current; s.target = ((to % 360) + 360) % 360
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { s.a = s.target; setSun(Math.round(s.target)); return }
    if (s.raf) return
    s.last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - s.last) / 1000); s.last = now
      const gap = ((s.target - s.a + 540) % 360) - 180
      s.v += (gap * 38 - s.v * 12.4) * dt; s.a += s.v * dt
      const shown = Math.round((((s.a % 360) + 360) % 360) * 2) / 2
      setSun((was) => (was === shown ? was : shown))
      s.raf = Math.abs(gap) > 0.2 || Math.abs(s.v) > 0.4 ? requestAnimationFrame(tick) : 0
    }
    s.raf = requestAnimationFrame(tick)
  }, [])
  React.useEffect(() => () => cancelAnimationFrame(st.current.raf), [])
  return [sun, aim] as const
}
const angleFrom = (e: { clientX: number; clientY: number }, el: Element) => { const r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); return Math.hypot(dx, dy) < 16 ? null : (Math.atan2(dx, -dy) * 180) / Math.PI }
type Setting = "colour" | "finish" | "light"
const SETTINGS: Record<Setting, { name: string; text: string }> = {
  colour: { name: "Colour", text: "Set it on the case, and the parts on it take it too." },
  finish: { name: "Finish", text: "Matte, powder coat, bead-blast or brushed. A finish changes the surface and leaves the colour as it is." },
  light: { name: "Light", text: "One sun lights the instrument. Its highlights and shadows follow the angle you set." },
}
/* The stage's ground: a pool of light on the side the sun is on, with shade opposite, drawn as two gradients over the
   site's own stage tone. A coloured case throws its own colour, lifted so its brightest channel is nearly full; a
   neutral one throws warm white. It moves only when the sun or the colour does. Site chrome, not a part. */
function StageLight({ tint, neutral, sun }: { tint: string; neutral: boolean; sun: number }) {
  const c = [1, 3, 5].map((i) => parseInt(tint.slice(i, i + 2), 16)), m = Math.max(...c, 1)
  const light = neutral ? "#fff4e4" : `rgb(${c.map((v) => Math.round((v / m) * 245)).join(" ")})`
  const rad = (sun * Math.PI) / 180
  return <div className="dm-light" data-neutral={neutral || undefined} aria-hidden style={{ ["--light" as string]: light, ["--sx" as string]: Math.sin(rad).toFixed(3), ["--sy" as string]: Math.cos(rad).toFixed(3) }} />
}
/* the sun's control: a dotted pad with the sun on a ring. Only its angle counts, as with the sun prop: drag anywhere
   on the pad and the sun goes to that side of the ring. Arrow keys step it 15 degrees. */
const SUN_NAMES: Record<number, string> = { 315: "top-left", 0: "top", 45: "top-right", 90: "right", 135: "bottom-right", 180: "bottom", 225: "bottom-left", 270: "left" }
function SunRing({ sun, onChange }: { sun: number; onChange: (sun: number) => void }) {
  const pad = React.useRef<HTMLDivElement>(null)
  const set = (e: { clientX: number; clientY: number }) => { if (!pad.current) return; const a = angleFrom(e, pad.current); if (a !== null) onChange(Math.round((a + 360) % 360)) }
  /* a drag is followed across the whole page until the button is let go, so leaving the pad never drops it; the sun
     stays where it was last put */
  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    set(e)
    const move = (m: PointerEvent) => { if (m.pointerId === e.pointerId) set(m) }
    const up = (u: PointerEvent) => { if (u.pointerId !== e.pointerId) return; removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up) }
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up)
  }
  return (
    <div ref={pad} className="dm-ring" role="slider" tabIndex={0} aria-label="Sun direction" aria-valuemin={0} aria-valuemax={359} aria-valuenow={sun} aria-valuetext={`${sun} degrees`}
      onPointerDown={down}
      onKeyDown={(e) => { const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 15 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -15 : 0; if (d) { e.preventDefault(); onChange((sun + d + 360) % 360) } }}>
      <i style={{ transform: `rotate(${sun}deg) translateY(calc(var(--r) * -1))` }} />
    </div>
  )
}
/* the three settings as one segmented control: a thumb slides under the chosen word */
function SettingTabs({ value, onChange }: { value: Setting; onChange: (v: Setting) => void }) {
  const box = React.useRef<HTMLDivElement>(null)
  const [at, setAt] = React.useState<{ x: number; w: number } | null>(null)
  React.useLayoutEffect(() => {
    const place = () => { const b = box.current?.querySelector<HTMLElement>("[aria-pressed=true]"); if (b) setAt({ x: b.offsetLeft, w: b.offsetWidth }) }
    place(); const ro = new ResizeObserver(place); if (box.current) ro.observe(box.current); document.fonts?.ready.then(place)
    return () => ro.disconnect()
  }, [value])
  return (
    <div className="dm-toggles" role="group" aria-label="Setting" ref={box}>
      {at && <i className="dm-thumb" style={{ transform: `translateX(${at.x}px)`, width: at.w }} />}
      {(Object.keys(SETTINGS) as Setting[]).map((k) => <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)}>{SETTINGS[k].name}</button>)}
    </div>
  )
}
function Demo() {
  const [setting, setSetting] = React.useState<Setting>("colour")
  const [color, setColor] = React.useState<Color>(ALL_COLORS[0])
  const [finish, setFinish] = React.useState<Finish>("matte")
  const [sun, aim] = useSprungSun(315)
  const [aimed, setAimed] = React.useState(315)   // where the pad's sun sits: the stage follows it at once, the instrument on the spring
  const [open, setOpen] = React.useState(false)
  const frame = React.useRef<HTMLDivElement>(null), slot = React.useRef<HTMLDivElement>(null), expand = React.useRef<HTMLButtonElement>(null)
  /* Expanding takes this same container out of its place in the page to fill the window, over the page dimmed; the
     settings keep their width and the stage takes the rest. Its place in the page keeps its height meanwhile, so
     nothing under it moves. */
  const grow = () => {
    if (!frame.current || !slot.current) return
    slot.current.style.height = `${frame.current.getBoundingClientRect().height}px`
    setOpen(true)
  }
  const shrink = React.useCallback(() => {
    setOpen(false)
    if (slot.current) slot.current.style.height = ""
    requestAnimationFrame(() => expand.current?.focus())
  }, [])
  /* while it is open: the page under it holds still, Escape closes it, and Tab stays inside it */
  React.useEffect(() => {
    if (!open) return
    const was = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); shrink(); return }
      if (e.key !== "Tab" || !frame.current) return
      const all = [...frame.current.querySelectorAll<HTMLElement>('button, [href], [tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent)
      if (!all.length) return
      const first = all[0], last = all[all.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener("keydown", key)
    return () => { document.body.style.overflow = was; document.removeEventListener("keydown", key) }
  }, [open, shrink])
  /* the stage and the settings, in the page or expanded: the same container either way */
  const body = (big: boolean) => (
    <>
        <div className="dm-stage">
          <StageLight tint={COLORS[color].hex} neutral={COLORS[color].neutral} sun={aimed} />
          <Later><Fit pad={40} max={big ? 1.7 : 1.15}><div style={{ ["--sk-radius" as string]: "10px", ["--sk-frame" as string]: "38px" }}><SynthKit sun={sun}><DemoSynth color={color} finish={finish} /></SynthKit></div></Fit></Later>
        </div>
        <div className="dm-panel">
          {/* the three settings, and on the far right the button that expands the container, or closes it again */}
          <div className="dm-bar">
            <SettingTabs value={setting} onChange={setSetting} />
            <button ref={expand} type="button" onClick={big ? shrink : grow} aria-label={big ? "Close" : "Expand"} title={big ? "Close" : "Expand"} className="dm-x">{big ? <X size={16} strokeWidth={1.75} aria-hidden /> : <Maximize2 size={16} strokeWidth={1.75} aria-hidden />}</button>
          </div>
          <p className="dm-text"><b>{SETTINGS[setting].name}.</b> {SETTINGS[setting].text}</p>
          <div className="dm-opts">
            {setting === "colour" && <>
              <small>{COLORS[color].name}</small>
              <div className="dm-swatches" role="group" aria-label="Colour">{ALL_COLORS.map((c) => <button key={c} type="button" aria-label={COLORS[c].name} title={COLORS[c].name} aria-pressed={color === c} style={{ ["--c" as string]: COLORS[c].hex }} onClick={() => setColor(c)}>
                {/* the docs' own sample of a surface: its sunlit gradient, sheen and grain, in the finish now chosen */}
                <span className="sk mx-sw" data-finish={finish} data-color={c} data-shade={shadeOf(c)} aria-hidden><span className="mx-sw-face" /></span></button>)}</div>
            </>}
            {setting === "finish" && <div className="dm-finishes" role="group" aria-label="Finish" style={{ ["--c" as string]: COLORS[color].hex }}>{ALL_FINISHES.map((f) => <button key={f} type="button" aria-pressed={finish === f} onClick={() => setFinish(f)}><Chip color={color} finish={f} wide /><em>{FINISHES[f].name}</em></button>)}</div>}
            {setting === "light" && <>
              <div className="dm-sun">
                <div><b>Sun</b><span>{aimed}°</span></div>
                <SunRing sun={aimed} onChange={(a) => { setAimed(a); aim(a) }} />
              </div>
              <code className="dm-code">{SUN_NAMES[aimed] ? `<SynthKit sun="${SUN_NAMES[aimed]}">` : `<SynthKit sun={${aimed}}>`}</code>
            </>}
          </div>
        </div>
    </>
  )
  return (
    <section className="dm-sec" id="demo">
      <div className="dt-head"><h2><b>Colour, finish and light.</b></h2><a className="dt-link" href="/docs/guides/materials" data-umami-event="Materials, colour and light">Materials, colour and light<Chev /></a></div>
      {/* the container, in its place in the page. Expanded, it fills the window */}
      <div className="dm-slot" ref={slot}>
        {open && <div className="dm-dim" aria-hidden onClick={shrink} />}
        <div className="dm" ref={frame} data-open={open || undefined} role={open ? "dialog" : undefined} aria-modal={open || undefined} aria-label={open ? "Colour, finish and light" : undefined}>
          {body(open)}
        </div>
      </div>
    </section>
  )
}

/* ── The footer: the closing line and its two ways on, the links, then the name set huge across the foot of the page.
   A letter turns Signal under the pointer and plays a soft note through a reverb. The reverb is the page's own, made
   here: the sound library has none. ── */
let room: { ctx: AudioContext; input: GainNode } | null = null
function reverb() {
  /* audio may only start after a click or a key press: before that, stay silent */
  if (typeof navigator !== "undefined" && navigator.userActivation && !navigator.userActivation.hasBeenActive) return null
  const ctx = audioContext(); if (!ctx) return null
  if (room && room.ctx === ctx) return room
  const len = Math.floor(ctx.sampleRate * 3.2), buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8) }
  const conv = ctx.createConvolver(); conv.buffer = buf
  const input = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(); dry.gain.value = 0.45; wet.gain.value = 0.7
  input.connect(dry).connect(ctx.destination); input.connect(conv).connect(wet).connect(ctx.destination)
  return (room = { ctx, input })
}
/* an organ-like note: a few sine partials, a soft start and a long tail, quiet */
function organ(midi: number, level = 0.045) {
  const r = reverb(); if (!r) return
  const { ctx, input } = r; if (ctx.state === "suspended") void ctx.resume()
  const t = ctx.currentTime, f = 440 * 2 ** ((midi - 69) / 12), g = ctx.createGain()
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6); g.connect(input)
  for (const [mult, amp] of [[0.5, 0.45], [1, 1], [2, 0.5], [3, 0.2], [4, 0.1]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = "sine"; o.frequency.value = f * mult; og.gain.value = amp; o.connect(og).connect(g); o.start(t); o.stop(t + 1.7) }
}
/* each letter, the note it plays, and how far down its box the letter itself starts, in ems: its target starts
   there, so a short letter (y, n) is not set off from the empty space over it. Only the target is trimmed; the letter
   is drawn whole. */
const NAME: [string, number, number][] = [["S", 50, 0.045], ["y", 57, 0.215], ["n", 62, 0.205], ["t", 65, 0.065], ["h", 69, 0.02], ["K", 72, 0.055], ["i", 74, 0.02], ["t", 77, 0.065]]
/* ── The band: every part by name in one slow line across the page, with a small live part after some of them. It sits
   between the agent section and the footer, pauses under the pointer, and holds still for reduced motion. ── */
const BAND: [string, string, boolean?][] = [
  ["Key", "key", true], ["Toggle", "toggle"], ["Button", "button"], ["Dial", "dial", true], ["Encoder", "encoder"], ["Selector", "selector", true], ["Fader", "fader", true], ["Ribbon", "ribbon"],
  ["Roller", "roller"], ["Wheel", "wheel"], ["Stick", "stick", true], ["Pad", "pad", true], ["Keybed", "keybed"], ["Switch", "switch", true], ["Slide switch", "slide-switch"], ["Segmented", "segmented"],
  ["Disc player", "disc-player", true], ["Record player", "record-player"], ["Display", "display"], ["Gauge", "gauge", true], ["Meter", "meter"], ["Lamp", "lamp"], ["Slide rule", "slide-rule"],
  ["Case", "case"], ["Stage", "stage"], ["Grille", "grille", true], ["Jack", "jack"], ["Screw", "screw"], ["Print", "print"], ["Blank", "blank"],
]
/* a small specimen for each part the grid above doesn't already have one for */
const MORE: Record<string, React.ReactNode> = {
  toggle: <Unit m="studio" rows={1}><Toggle at="1,1" legend="A" defaultPressed /><Toggle at="2,1" legend="B" /></Unit>,
  button: <div style={{ zoom: 2.4 }}><Button tone="ok" active>Run</Button></div>,
  keybed: <Unit m="studio" cols={4} rows={2}><Keybed at="1,1" rows={2} width={0.5} keys={8} from="C3" /></Unit>,
  roller: <Unit m="office" rows={1}><Roller at="1,1" span="2x1" label="Wave" options={["Sine", "Triangle", "Square", "Saw"]} defaultValue="Square" /></Unit>,
  "slide-switch": <Unit m="alloy" rows={1}><SlideSwitch at="1,1" label="Range" options={["Lo", "Mid", "Hi"]} defaultValue="Mid" /><SlideSwitch at="2,1" label="Sync" options={["Off", "On"]} defaultValue="On" /></Unit>,
  segmented: <Unit m="studio" cols={4} rows={1}><Segmented at="1,1" options={["A", "B", "C", "D"]} defaultValue="B" aria-label="Bank" /></Unit>,
  "record-player": <Unit m="lathe" cols={4} rows={3}><RecordPlayer at="1,1" span="4x3" record="ochre" /></Unit>,
  lamp: <Unit m="night" rows={1}><Lamp at="1,1" span="1x1" label="Power" on /><Lamp at="2,1" span="1x1" label="Play" tone="ok" on /></Unit>,
  "slide-rule": <Unit m="studio" cols={4} rows={1}><SlideRule at="1,1" span="4x1" bands={[{ label: "FM", marks: [88, 98, 108] }]} value={50} /></Unit>,
  case: <Case material="office" cols={2} rows={2} />,
  stage: <div style={{ width: 300 }}><Stage scene="concrete"><Case material="studio" cols={2} rows={1}><Key at="1,1" legend="A" /><Key at="2,1" legend="B" /></Case></Stage></div>,
  jack: <Unit m="night" bare rows={1}><Jack at="1,1" span="1x1" size="large" /><Jack at="2,1" span="1x1" /></Unit>,
  screw: <Unit m="alloy" bare rows={1}><Screw at="1,1" drive="cross" size="large" /><Screw at="2,1" drive="slot" size="large" /></Unit>,
  print: <Unit m="studio" bare cols={3} rows={1}><Print at="1,1" span="3x1" size="name" text="IN-5" subtitle="Filter" /></Unit>,
  blank: <Unit m="field"><Blank at="1,1" span="2x2" screws /></Unit>,
}
/** A part's specimen by its id, as the band shows it. The share image is built from these too. */
export const specimen = (id: string) => MORE[id] ?? PARTS.find((p) => p.id === id)?.live
function Band() {
  const box = React.useRef<HTMLDivElement>(null), track = React.useRef<HTMLDivElement>(null)
  const [on, setOn] = React.useState(false)
  /* the band's pictures are half of everything on the page, so each of its two runs is drawn later, as its own job;
     the names hold the band's place (and its height, in home.css) until then */
  const drawn = [useLater(box), useLater(box)]
  /* the band drifts on its own. Drag it and it follows the pointer, keeps the speed it was let go at, then eases back
     to its drift. It rests under the pointer, a sideways swipe on a trackpad moves it, and a drag never fires a link. */
  const st = React.useRef({ x: 0, v: 0, down: false, dragging: false, hover: false, px: 0, pt: 0, moved: 0, swallow: false })
  React.useEffect(() => {
    const el = track.current!, wrap = box.current!, s = st.current
    const drift = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : -50   // px a second
    s.v = drift
    let raf = 0, last = performance.now(), seen = true
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      if (!s.dragging) { s.v += ((s.hover ? 0 : drift) - s.v) * Math.min(1, dt * 2.6); s.x += s.v * dt }
      const half = el.scrollWidth / 2
      if (half > 0) s.x = -((((-s.x) % half) + half) % half)
      el.style.transform = `translate3d(${s.x.toFixed(2)}px,0,0)`
      raf = seen ? requestAnimationFrame(tick) : 0
    }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; setOn(seen); if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick) } })
    io.observe(wrap)
    const wheel = (e: WheelEvent) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); s.x -= e.deltaX; s.v = -e.deltaX * 12 } }
    wrap.addEventListener("wheel", wheel, { passive: false })
    return () => { cancelAnimationFrame(raf); io.disconnect(); wrap.removeEventListener("wheel", wheel) }
  }, [])
  const down = (e: React.PointerEvent) => { const s = st.current; s.down = true; s.dragging = false; s.moved = 0; s.px = e.clientX; s.pt = performance.now() }
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = st.current; if (!s.down) return
    const dx = e.clientX - s.px, now = performance.now(), dt = Math.max(1, now - s.pt) / 1000
    s.moved += Math.abs(dx); s.px = e.clientX; s.pt = now
    if (!s.dragging && s.moved > 6) { s.dragging = true; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.dataset.dragging = "" }
    if (s.dragging) { s.x += dx; s.v = s.v * 0.6 + (dx / dt) * 0.4 }
  }
  const up = (e: React.PointerEvent<HTMLDivElement>) => { const s = st.current; if (s.dragging) { s.swallow = true; setTimeout(() => { s.swallow = false }, 0) } s.down = false; s.dragging = false; delete e.currentTarget.dataset.dragging }
  const run = (hidden: boolean) => (
    <div className="bd-run" aria-hidden={hidden || undefined}>
      {BAND.map(([name, id]) => (
        /* the name is the link, and it reaches over the image, so either one is the same target with one hover */
        <span className="bd-item" key={id}>
          <a href={`/components/${id}`} tabIndex={hidden ? -1 : undefined} draggable={false}>{name}</a>
          {drawn[hidden ? 1 : 0] && <span className="bd-part" inert aria-hidden><SynthKit sun={315}><div style={SHAPE}>{specimen(id)}</div></SynthKit></span>}
        </span>
      ))}
    </div>
  )
  return (
    <div className="bd" role="group" aria-label="Parts" ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") st.current.hover = true }} onPointerLeave={() => { st.current.hover = false }}
      onClickCapture={(e) => { if (st.current.swallow) { e.preventDefault(); e.stopPropagation() } }}>
      <div className="bd-track" ref={track}><InView.Provider value={on}>{run(false)}{run(true)}</InView.Provider></div>
    </div>
  )
}
function HomeFooter() {
  return (
    <footer className="fa">
      <div className="fa-foot"><FooterLinks /></div>
      <div className="fa-name" aria-hidden style={{ ["--name" as string]: COLORS.signal.hex }}>
        {NAME.map(([ch, midi, top], i) => <button key={i} type="button" style={{ ["--top" as string]: `${top}em` }} tabIndex={-1} onPointerEnter={(e) => { if (e.pointerType === "mouse") organ(midi) }} onClick={() => organ(midi, 0.07)}>{ch}</button>)}
      </div>
    </footer>
  )
}

function AgCopy({ text }: { text: string }) {
  const [done, setDone] = React.useState(false)
  return <button className="ag-copy" type="button" data-umami-event="Copy prompt" onClick={() => { navigator.clipboard?.writeText(text); setDone(true); setTimeout(() => setDone(false), 1400) }}>{done ? "Copied" : "Copy"}</button>
}
/* The comments (comments.tsx) are for a desktop only: a wide window with a mouse. Anything else never loads them. */
const Comments = React.lazy(() => import("@docs/comments"))
const DESK = "(min-width: 1024px) and (hover: hover) and (pointer: fine)"
function useDesk() {
  const [on, set] = React.useState(false)
  React.useEffect(() => {
    const m = matchMedia(DESK), f = () => set(m.matches)
    f(); m.addEventListener("change", f)
    return () => m.removeEventListener("change", f)
  }, [])
  return on
}

export function HomePage() {
  const sun = 315
  /* every part example on the page: 10px corners in a 15px frame */
  const shape = { ["--sk-radius" as string]: "10px", ["--sk-frame" as string]: "15px" }
  const desk = useDesk()
  return (
    <>
    <div className="ch-page">
      <header className="ch-hero">
        <h1>Synth controls for <br />your next project.</h1>
        <p>Keys, knobs, faders, pads and displays that look, move and sound like real hardware. Built for React.</p>
        <div className="ch-go"><Go at="hero" /><a className="bt bt-line" href="#agent" data-umami-event="Build with an agent">Build with an agent<Chev down /></a></div>
        <div className="ch-hero-kit"><Fit pad={0} max={1.12}><div style={{ ["--sk-canvas" as string]: "var(--hp-bg)" }}><SynthKit sun={sun}><Hero scene={null} shortcuts={false} sun={sun} /></SynthKit></div></Fit></div>
      </header>

      {/* the parts, from the grid: six squares to a row, hairlines between, each named and linked */}
      <section className="ch-parts" id="parts">
        <div className="dt-head sy-pad"><h2><b>Controls you don’t have to build.</b></h2><a className="dt-link" href="/components" data-umami-event="All parts">All parts<Chev /></a></div>
        <Seen className="ch-grid" style={shape}>
          {PARTS.map((p) => (
            <div key={p.id} className="ch-cell" data-wide={p.wide || undefined} style={{ ["--tone" as string]: p.tone }}>
              <Later><Fit pad={p.id === "keybed" ? 30 : 22} max={1.3}><SynthKit sun={sun}>{p.live}</SynthKit></Fit></Later>
              <a href={`/components/${p.id}`}>{p.name}<Chev /></a>
            </div>
          ))}
        </Seen>
      </section>

      <Demo />

      {/* with an agent: three plain facts, then the real prompt to copy */}
      <section className="ag" id="agent">
        <div className="dt-head"><h2><b>Build an instrument with your agent.</b></h2><a className="dt-link" href="/docs/installation#agent" data-umami-event="Set up with your agent">Set up with your agent<Chev /></a></div>
        <div className="ag-cards">
          <p><b>One file to read.</b> <a href="/llms-full.txt">llms-full.txt</a> has every part, prop, block and kit.</p>
          <p><b>Installs by name.</b> Parts come from the @synthkit registry through the shadcn CLI.</p>
          <p><b>The code is yours.</b> The source lands in your project, so your agent edits it like the rest of your code.</p>
        </div>
        <div className="ag-prompt">
          <div><small>Setup prompt</small><AgCopy text={SETUP + "<what you want to build>"} /></div>
          <pre>{SETUP}<i>{SETUP_EXAMPLE}</i></pre>
        </div>
      </section>

      <Band />
      <HomeFooter />
    </div>
    {desk && <React.Suspense fallback={null}><Comments /></React.Suspense>}
    </>
  )
}

