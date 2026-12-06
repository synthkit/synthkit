/* The glass renderer: one WebGL2 context for the whole page, shared by every glass screen.
   Browsers keep only about sixteen live contexts per page, so a screen never owns one. Each frame the renderer draws
   every visible screen in turn into its offscreen canvas and copies the result into the screen's own 2D canvas.

   - Made on first use, so importing this module touches no browser API (server rendering is safe).
   - At most 30 frames a second, at most 2× pixel density: soft moving content gains nothing from more.
   - Screens off-screen are skipped; with none visible the loop stops.
   - Reduced motion holds every screen at its still moment.
   - If the browser drops the context, programs are rebuilt when it comes back; meanwhile screens keep their last frame.
   - Without WebGL2, `glassSupported()` is false and the caller shows its fallback. */

export type Uniform = number | number[] | Float32Array
export type GlassDraw = {
  /** Fragment shader source, GLSL ES 3.00, without the #version line. Programs are cached by source. */
  frag: string
  /** Uniforms for this frame. Every screen also gets R (size, device px), T (seconds), D (pixel ratio). */
  uniforms: (t: number) => Record<string, Uniform>
  /** The moment shown under reduced motion, in seconds. */
  still?: number
}

type Screen = { cv: HTMLCanvasElement; ctx: CanvasRenderingContext2D; draw: GlassDraw; on: boolean }
type Prog = { p: WebGLProgram; loc: Map<string, WebGLUniformLocation | null>; types: Map<string, number> }

const FPS = 30, DPR_MAX = 2
const VS = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`

let gl: WebGL2RenderingContext | null = null, glc: HTMLCanvasElement | null = null, failed = false
let progs = new Map<string, Prog>()
const screens = new Set<Screen>()
let io: IntersectionObserver | null = null, raf = 0, last = 0, t0 = 0
let reduce: MediaQueryList | null = null

function setup(): boolean {
  if (gl) return true
  if (failed || typeof document === "undefined") return false
  glc = document.createElement("canvas")
  gl = glc.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: false, powerPreference: "low-power" })
  if (!gl) { failed = true; return false }
  glc.addEventListener("webglcontextlost", (e) => { e.preventDefault(); progs = new Map(); cancelAnimationFrame(raf); raf = 0 })
  glc.addEventListener("webglcontextrestored", () => kick())
  io = new IntersectionObserver((es) => { for (const e of es) for (const s of screens) if (s.cv === e.target) s.on = e.isIntersecting; kick() })
  reduce = matchMedia("(prefers-reduced-motion: reduce)")
  reduce.addEventListener("change", kick)
  t0 = performance.now()
  return true
}

export function glassSupported(): boolean { return setup() }

function program(src: string): Prog | null {
  const g = gl!
  const hit = progs.get(src); if (hit) return hit
  const sh = (type: number, s: string) => {
    const o = g.createShader(type)!; g.shaderSource(o, s); g.compileShader(o)
    if (!g.getShaderParameter(o, g.COMPILE_STATUS)) { console.error("[instrument] glass shader:", g.getShaderInfoLog(o)); return null }
    return o
  }
  const v = sh(g.VERTEX_SHADER, VS), f = sh(g.FRAGMENT_SHADER, "#version 300 es\n" + src)
  if (!v || !f) return null
  const p = g.createProgram()!; g.attachShader(p, v); g.attachShader(p, f); g.linkProgram(p)
  g.deleteShader(v); g.deleteShader(f)
  if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.error("[instrument] glass program:", g.getProgramInfoLog(p)); return null }
  const types = new Map<string, number>()
  for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const u = g.getActiveUniform(p, i)!; types.set(u.name.replace(/\[0\]$/, ""), u.type) }
  const pr = { p, loc: new Map(), types }; progs.set(src, pr); return pr
}

function set(pr: Prog, name: string, v: Uniform) {
  const g = gl!
  if (!pr.loc.has(name)) pr.loc.set(name, g.getUniformLocation(pr.p, name))
  const l = pr.loc.get(name); if (!l) return
  const a = typeof v === "number" ? [v] : v
  switch (pr.types.get(name)) {
    case g.FLOAT: g.uniform1fv(l, a); break
    case g.FLOAT_VEC2: g.uniform2fv(l, a); break
    case g.FLOAT_VEC3: g.uniform3fv(l, a); break
    case g.FLOAT_VEC4: g.uniform4fv(l, a); break
    case g.INT: g.uniform1i(l, a[0]); break
  }
}

function frame(now: number) {
  raf = 0
  const g = gl; if (!g || g.isContextLost()) return
  const live = [...screens].filter((s) => s.on)
  if (!live.length) return
  const still = reduce!.matches
  if (!still) raf = requestAnimationFrame(frame)
  if (!still && now - last < 1000 / FPS - 4) return
  last = now
  const dpr = Math.min(devicePixelRatio || 1, DPR_MAX)
  for (const s of live) {
    const w = Math.round(s.cv.clientWidth * dpr), h = Math.round(s.cv.clientHeight * dpr)
    if (!w || !h) continue
    if (s.cv.width !== w || s.cv.height !== h) { s.cv.width = w; s.cv.height = h }
    if (glc!.width < w || glc!.height < h) { glc!.width = Math.max(glc!.width, w); glc!.height = Math.max(glc!.height, h) }
    const pr = program(s.draw.frag); if (!pr) continue
    const T = still ? s.draw.still ?? 0 : (now - t0) / 1000
    g.useProgram(pr.p); g.viewport(0, 0, w, h)
    set(pr, "R", [w, h]); set(pr, "T", T); set(pr, "D", dpr)
    for (const [k, v] of Object.entries(s.draw.uniforms(T))) set(pr, k, v)
    g.drawArrays(g.TRIANGLES, 0, 3)
    s.ctx.drawImage(glc!, 0, glc!.height - h, w, h, 0, 0, w, h)
  }
}

function kick() { if (!raf && gl) raf = requestAnimationFrame(frame) }

/** Draw `draw` into `cv` until the returned function is called. Returns null without WebGL2. */
export function glassScreen(cv: HTMLCanvasElement, draw: GlassDraw): (() => void) | null {
  if (!setup()) return null
  const ctx = cv.getContext("2d"); if (!ctx) return null
  const s: Screen = { cv, ctx, draw, on: false }
  screens.add(s); io!.observe(cv); kick()
  return () => { screens.delete(s); io?.unobserve(cv) }
}
