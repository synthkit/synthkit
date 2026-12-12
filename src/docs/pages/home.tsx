/* The home page: the claim and the IN-5 to play, a grid of the parts running, one instrument to recolour, refinish
   and relight, how to build with an agent, every part by name in a band, and the footer. Every part on it is live. */
import * as React from "react"
import { Maximize2 } from "lucide-react"
import { Modal, barBtn } from "@docs/modal"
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

/* the hero's instrument: the IN-5, with its scene and its typing shortcuts off so the page stays still and quiet */
const Hero = RubberSynth as React.ComponentType<{ scene?: null; sun?: number; shortcuts?: boolean }>
const Unit = ({ m, cols = 2, rows = 2, color, bare, children }: { m: Material; cols?: number; rows?: number; color?: Color; bare?: boolean; children: React.ReactNode }) => <Case material={m} color={color} bed={bare ? "none" : undefined} cols={cols} rows={rows}>{children}</Case>
type Part = { id: string; name: string; tone: string; wide?: boolean; live: React.ReactNode }
const GREEN = "#3fae5a", OCHRE = "#de9a16", SIGNAL = "#f0551f", BLUE = "#4f8df0", VIOLET = "#a777ee"
/* a made-up level, as if a beat were playing: a hit every half second that dies away, the same for every reader of it,
   so the Gauge and the Meter move together. It holds still for reduced motion. */
const AMPS = [1, 0.45, 0.8, 0.6, 0.95, 0.4, 0.7, 0.85]
const levelAt = (t: number) => { const n = Math.floor(t / 480), into = t % 480; return 0.18 + 0.74 * AMPS[n % AMPS.length] * Math.exp(-into / 210) + 0.04 * Math.sin(t / 130) }
function useLevel() {
  const [v, setV] = React.useState(0.5)
  React.useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const id = setInterval(() => setV(levelAt(performance.now())), 50)
    return () => clearInterval(id)
  }, [])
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
const SETUP = `Read https://synthkit.dev/llms-full.txt and follow its install steps. Then build this with SynthKit parts, make it play, and fix any SynthKit warnings in the console:

`
const GITHUB = "https://github.com/synthkit/synthkit"
/* scales what it holds to fit its cell, so every part sits in its cell with the same margin */
function Fit({ pad = 40, max = 1.25, children }: { pad?: number; max?: number; children: React.ReactNode }) {
  const box = React.useRef<HTMLDivElement>(null), inner = React.useRef<HTMLDivElement>(null)
  const [s, setS] = React.useState(1)
  React.useLayoutEffect(() => {
    const b = box.current!, n = inner.current!
    const ro = new ResizeObserver(() => { if (n.offsetWidth) setS(Math.min(max, (b.clientWidth - pad * 2) / n.offsetWidth, (b.clientHeight - pad * 2) / n.offsetHeight)) })
    ro.observe(b); ro.observe(n); return () => ro.disconnect()
  }, [pad, max])
  return <div className="g-fit" ref={box}><div ref={inner} style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%,-50%) scale(${s})`, width: "max-content" }}>{children}</div></div>
}
/* a chevron for the outlined buttons: down for a jump within the page, right for a link that leaves it */
const Chev = ({ down }: { down?: boolean }) => <svg className="ch-chev" data-down={down || undefined} width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4.5 2.5 8 6l-3.5 3.5" /></svg>
/* the two buttons: filled for the one main action, which carries no chevron, and outlined for the rest, where a
   right chevron means the link leaves the page and a down chevron means it jumps. Each comes large or small. */
const Btn = ({ href, down, small, children }: { href: string; down?: boolean; small?: boolean; children: React.ReactNode }) => <a className={`bt bt-line${small ? " bt-s" : ""}`} href={href}>{children}<Chev down={down} /></a>
const Go = ({ small }: { small?: boolean }) => <a className={`bt bt-fill${small ? " bt-s" : ""}`} href="/docs/installation">Get started</a>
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

/* a sun that follows where it is aimed on a spring: it lags, eases in and settles, and stays where it was left */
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
      s.v += (gap * 38 - s.v * 10.5) * dt; s.a += s.v * dt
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
const SETTINGS: Record<Setting, { name: string; text: string; doc: string; to: string }> = {
  colour: { name: "Colour", text: "Pick one. It is a prop on the case, and every part on it takes it.", doc: "Palette", to: "/docs/reference/palette" },
  finish: { name: "Finish", text: "Matte, powder coat, bead-blast or brushed. One prop, and the surface of every part changes.", doc: "Materials and colour", to: "/docs/guides/materials" },
  light: { name: "Light", text: "One sun lights the instrument. Move it round the pad, and every highlight and shadow follows.", doc: "Sunlight", to: "/docs/guides/sun" },
}
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
function useTheme(): Theme {
  const [t, setT] = React.useState<Theme>(() => (document.documentElement.dataset.theme as Theme) ?? "dark")
  React.useEffect(() => { const o = new MutationObserver(() => setT(document.documentElement.dataset.theme as Theme)); o.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); return () => o.disconnect() }, [])
  return t
}
const FRAG = `precision highp float;uniform vec2 r;uniform float t,k;uniform vec3 a,b,c;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,m=.5;for(int i=0;i<4;i++){v+=m*n(p);p*=2.02;m*=.5;}return v;}
void main(){vec2 p=(gl_FragCoord.xy-.5*r)/r.y;float s=t*.045;
vec2 q=vec2(fbm(p*1.2+s),fbm(p*1.2-s+4.2));float f=fbm(p*1.5+q*1.9+vec2(s*.7,-s*.4));
vec3 col=mix(a,b,smoothstep(.28,.82,f));
float glow=smoothstep(1.05,0.,length(p*vec2(.85,1.05)))*(.5+.5*fbm(p*2.1-q*1.4+s));
col=mix(col,c,glow*k);col+=(h(gl_FragCoord.xy+fract(t))-.5)/170.;gl_FragColor=vec4(col,1.);}`
function StageShader({ tint }: { tint: string }) {
  const ref = React.useRef<HTMLCanvasElement>(null)
  const theme = useTheme()
  const look = React.useRef({ a: [0, 0, 0], b: [0, 0, 0], c: [0, 0, 0], k: 0 })
  look.current = theme === "dark" ? { a: rgb("#050506"), b: rgb("#1a1a1d"), c: rgb(tint), k: 0.34 } : { a: rgb("#f4f3ef"), b: rgb("#ffffff"), c: rgb(tint), k: 0.3 }
  React.useEffect(() => {
    const cv = ref.current!, gl = cv.getContext("webgl", { antialias: false, alpha: false })
    if (!gl) return
    const sh = (type: number, src: string) => { const o = gl.createShader(type)!; gl.shaderSource(o, src); gl.compileShader(o); return o }
    const prog = gl.createProgram()!
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}")); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const u = (name: string) => gl.getUniformLocation(prog, name)
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    let raf = 0, seen = true
    const draw = (now: number) => {
      raf = 0
      const w = Math.max(2, Math.round(cv.clientWidth / 2)), hh = Math.max(2, Math.round(cv.clientHeight / 2))
      if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; gl.viewport(0, 0, w, hh) }
      const l = look.current
      gl.uniform2f(u("r"), w, hh); gl.uniform1f(u("t"), still ? 12 : now / 1000); gl.uniform1f(u("k"), l.k)
      gl.uniform3fv(u("a"), l.a); gl.uniform3fv(u("b"), l.b); gl.uniform3fv(u("c"), l.c)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      if (seen && !still) raf = requestAnimationFrame(draw)
    }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(draw) })
    io.observe(cv); const ro = new ResizeObserver(() => { if (!raf) raf = requestAnimationFrame(draw) }); ro.observe(cv)
    const redraw = () => { if (!raf) raf = requestAnimationFrame(draw) }; cv.addEventListener("redraw", redraw)
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); cv.removeEventListener("redraw", redraw) }
  }, [])
  React.useEffect(() => { ref.current?.dispatchEvent(new Event("redraw")) }, [theme, tint])
  return <canvas ref={ref} className="dm-shader" aria-hidden />
}
/* the sun's control: a dotted pad with the sun on a ring. Only its angle counts, as with the sun prop: drag anywhere
   on the pad and the sun goes to that side of the ring. Arrow keys step it 15 degrees. */
const SUN_NAMES: Record<number, string> = { 315: "top-left", 0: "top", 45: "top-right", 90: "right", 135: "bottom-right", 180: "bottom", 225: "bottom-left", 270: "left" }
function SunRing({ sun, onChange }: { sun: number; onChange: (sun: number) => void }) {
  const set = (e: React.PointerEvent<HTMLDivElement>) => { const a = angleFrom(e, e.currentTarget); if (a !== null) onChange(Math.round((a + 360) % 360)) }
  return (
    <div className="dm-ring" role="slider" tabIndex={0} aria-label="Sun direction" aria-valuemin={0} aria-valuemax={359} aria-valuenow={sun} aria-valuetext={`${sun} degrees`}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); set(e) }} onPointerMove={(e) => { if (e.buttons) set(e) }}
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
  const [aimed, setAimed] = React.useState(315)   // where the pad's sun sits; the light follows it on the spring
  const [open, setOpen] = React.useState(false)
  const frame = React.useRef<HTMLDivElement>(null), expand = React.useRef<HTMLButtonElement>(null)
  /* the stage and the settings, drawn in the page or, expanded, in the modal: one state, so a choice carries across */
  const body = (big: boolean) => (
    <>
        <div className="dm-stage">
          <StageShader tint={COLORS[color].hex} />
          <Fit pad={40} max={big ? 1.7 : 1.15}><div style={{ ["--sk-radius" as string]: "10px", ["--sk-frame" as string]: "38px" }}><SynthKit sun={sun}><DemoSynth color={color} finish={finish} /></SynthKit></div></Fit>
        </div>
        <div className="dm-panel">
          {/* the three settings, and on the far right the docs' own expand; in the modal the close button takes its place */}
          <div className="dm-bar">
            <SettingTabs value={setting} onChange={setSetting} />
            {!big && <button ref={expand} type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label="Expand" title="Expand" className={`dm-x ${barBtn}`}><Maximize2 size={15} strokeWidth={1.75} aria-hidden /></button>}
          </div>
          <p className="dm-text"><b>{SETTINGS[setting].name}.</b> {SETTINGS[setting].text}</p>
          <a className="dm-doc" href={SETTINGS[setting].to}>{SETTINGS[setting].doc}<Chev /></a>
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
      <div className="dt-head"><h2><b>Colour, finish and light.</b> Three settings change every part at once. Pick one and try it.</h2></div>
      {/* the container. Expanded, the same stage and settings open in the modal the docs' demos use */}
      <div className="dm" ref={frame} data-away={open || undefined}>
        {!open && body(false)}
      </div>
      {open && (
        <Modal name="Colour, finish and light" from={frame} onClosed={() => { setOpen(false); requestAnimationFrame(() => expand.current?.focus()) }} head={<span className="flex items-center px-2 text-[13.5px] font-medium text-[var(--ink2)]">Colour, finish and light</span>} actions={null}>
          <div className="ch-page dm-full" data-page="home"><div className="dm">{body(true)}</div></div>
        </Modal>
      )}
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
const NAME: [string, number][] = [["S", 50], ["y", 57], ["n", 62], ["t", 65], ["h", 69], ["K", 72], ["i", 74], ["t", 77]]
const LAYERS: [string, [string, string][]][] = [
  ["Blocks", [["Keyboard", "/components/blocks/keyboard"], ["Keypad", "/components/blocks/keypad"], ["Pad bank", "/components/blocks/pad-bank"], ["Step grid", "/components/blocks/step-grid"]]],
  ["Kits", [["IN-1 Recorder", "/kits/in-1"], ["IN-2 Groovebox", "/kits/in-2"], ["IN-4 Synth", "/kits/in-4"], ["IN-5 Rubber synth", "/kits/in-5"]]],
  ["Audio", [["Basics", "/audio"], ["Engines", "/audio/engines"], ["MIDI", "/audio/midi"], ["Plugins and hardware", "/audio/plugins-and-hardware"]]],
  ["Docs", [["Get started", "/docs"], ["Guides", "/docs/guides"], ["Reference", "/docs/reference"], ["GitHub", GITHUB]]],
]
const FIVE: [string, [string, string][]][] = [["Parts", [["Controls", "/components#controls"], ["Readouts", "/components#readouts"], ["Building pieces", "/components#building-pieces"], ["All parts", "/components"]]], ...LAYERS]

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
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick) } })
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
          <span className="bd-part" inert aria-hidden><SynthKit sun={315}><div style={SHAPE}>{specimen(id)}</div></SynthKit></span>
        </span>
      ))}
    </div>
  )
  return (
    <div className="bd" role="group" aria-label="Every part" ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") st.current.hover = true }} onPointerLeave={() => { st.current.hover = false }}
      onClickCapture={(e) => { if (st.current.swallow) { e.preventDefault(); e.stopPropagation() } }}>
      <div className="bd-track" ref={track}>{run(false)}{run(true)}</div>
    </div>
  )
}
function HomeFooter() {
  return (
    <footer className="fa">
      <div className="fa-top">
        <div className="dt-head"><h2><b>Build your own instrument.</b> Installs with shadcn. The code is yours.</h2></div>
        <div className="ch-go"><Go /><Btn href="/components">Browse the parts</Btn></div>
      </div>
      <div className="fa-links">
        {FIVE.map(([h, items]) => <div key={h} className="fa-col"><small>{h}</small>{items.map(([i, path]) => <a key={i} href={path}>{i}</a>)}</div>)}
        <small className="fa-note">Free under MIT</small>
      </div>
      <div className="fa-name" role="group" aria-label="SynthKit. Each letter plays a note." style={{ ["--name" as string]: COLORS.signal.hex }}>
        {NAME.map(([ch, midi], i) => <button key={i} type="button" aria-label={`${ch}, plays a note`} onPointerEnter={(e) => { if (e.pointerType === "mouse") organ(midi) }} onClick={() => organ(midi, 0.07)}>{ch}</button>)}
      </div>
    </footer>
  )
}

function AgCopy({ text }: { text: string }) {
  const [done, setDone] = React.useState(false)
  return <button className="ag-copy" type="button" onClick={() => { navigator.clipboard?.writeText(text); setDone(true); setTimeout(() => setDone(false), 1400) }}>{done ? "Copied" : "Copy"}</button>
}
export function HomePage() {
  const sun = 315
  /* every part example on the page: 10px corners in a 15px frame */
  const shape = { ["--sk-radius" as string]: "10px", ["--sk-frame" as string]: "15px" }
  return (
    <div className="ch-page">
      <header className="ch-hero">
        <h1>Synth controls for<br />your next project.</h1>
        <p>Keys, knobs, faders, pads and displays that look, move and feel like real hardware. Built for React.</p>
        <div className="ch-go"><Go /><Btn href="#agent" down>Build with an agent</Btn></div>
        <div className="ch-hero-kit"><Fit pad={0} max={1.12}><div style={{ ["--sk-canvas" as string]: "var(--hp-bg)" }}><SynthKit sun={sun}><Hero scene={null} shortcuts={false} sun={sun} /></SynthKit></div></Fit></div>
      </header>

      {/* the parts, from the grid: six squares to a row, hairlines between, each named and linked */}
      <section className="ch-parts" id="parts">
        <div className="dt-head sy-pad"><h2><b>Controls you don’t have to build.</b> Each one below is the real component, running. Press, turn and slide them.</h2><Btn href="/components" small>See all the parts</Btn></div>
        <div className="ch-grid" style={shape}>
          {PARTS.map((p) => (
            <div key={p.id} className="ch-cell" data-wide={p.wide || undefined} style={{ ["--tone" as string]: p.tone }}>
              <Fit pad={p.id === "keybed" ? 30 : 22} max={1.3}><SynthKit sun={sun}>{p.live}</SynthKit></Fit>
              <a href={`/components/${p.id}`}>{p.name}<Chev /></a>
            </div>
          ))}
        </div>
      </section>

      <Demo />

      {/* with an agent: three plain facts, then the real prompt to copy */}
      <section className="ag" id="agent">
        <div className="dt-head"><h2><b>Your agent can build with it.</b> The docs are written for agents as well as people.</h2></div>
        <div className="ag-cards">
          <p><b>One file to read.</b> <a href="/llms-full.txt">llms-full.txt</a> has every part, prop, block and kit.</p>
          <p><b>Installs by name.</b> Parts come from the @synthkit registry through the shadcn CLI.</p>
          <p><b>The code is yours.</b> The source lands in your project, so the next prompt can change anything.</p>
        </div>
        <div className="ag-prompt">
          <div><small>Setup prompt</small><AgCopy text={SETUP + "<what you want to build>"} /></div>
          <pre>{SETUP}<i>A four-pad drum machine beside a one-octave bass synth, in a dark case.</i></pre>
        </div>
      </section>

      <Band />
      <HomeFooter />
    </div>
  )
}

type Theme = "light" | "dark"
