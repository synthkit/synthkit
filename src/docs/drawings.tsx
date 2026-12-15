import * as React from "react"

/* Drawings: a line drawing of each part and block for the Components overview, in isometric. They are illustrations
   on the site, not parts, so the rule that parts are seen from straight above doesn't apply. Each is described once as
   a few simple solids (prisms: a shape in plan, raised between two heights), then projected and drawn as line art.
   The look comes from three layers, not from hand-drawn lines:
   1. every face, filled in ink with a wide stroke: the union of the solids, grown outward;
   2. every face, filled in the paper colour: what is left of layer 1 is the silhouette, a heavy line round the whole;
   3. every face again in order, back to front, filled in paper with a thin stroke, then the thin detail lines: so a
      solid in front hides what is behind it, and every inner edge is a fine line.
   One ink (currentColor) on the paper colour (--draw-paper, the colour behind it). No shading, so the sun has nothing
   to move. Site only: they never ship in the registry. */

type P2 = [number, number]
type P3 = [number, number, number]
type Item = { face: P2[] } | { line: P2[]; closed?: boolean; fill?: boolean }

/* x runs to the lower right, y to the lower left, z up */
const C = Math.cos(Math.PI / 6)
const iso = ([x, y, z]: P3): P2 => [(x - y) * C, (x + y) / 2 - z]

/** A rounded rectangle in plan, as points clockwise from the top left. */
function rr(x: number, y: number, w: number, d: number, r: number, n = 6): P2[] {
  r = Math.min(r, w / 2, d / 2)
  const pts: P2[] = []
  const corner = (cx: number, cy: number, a0: number) => {
    if (r === 0) { pts.push([cx, cy]); return }
    for (let i = 0; i <= n; i++) { const a = ((a0 + (90 * i) / n) * Math.PI) / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]) }
  }
  corner(x + r, y + r, 180); corner(x + w - r, y + r, 270); corner(x + w - r, y + d - r, 0); corner(x + r, y + d - r, 90)
  return pts
}
/** A circle in plan. */
const circle = (cx: number, cy: number, r: number, n = 40): P2[] =>
  Array.from({ length: n }, (_, i) => [cx + r * Math.cos((2 * Math.PI * i) / n), cy + r * Math.sin((2 * Math.PI * i) / n)] as P2)

/* the outline round a set of points (monotone chain) */
function hull(pts: P2[]): P2[] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = (list: P2[]) => { const h: P2[] = []; for (const q of list) { while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q) } h.pop(); return h }
  return [...half(p), ...half([...p].reverse())]
}

/** A solid: a convex face pushed along v, which points toward the viewer (no part of it negative). Its sides are the
    outline round both ends, and the end it is pushed to is the face you see. */
function extrude(base: P3[], [vx, vy, vz]: P3): Item[] {
  const near = base.map(([x, y, z]) => iso([x + vx, y + vy, z + vz]))
  return [{ face: hull([...base.map(iso), ...near]) }, { face: near }]
}
/** A solid: a convex shape in plan, raised from z0 to z1. */
const prism = (plan: P2[], z0: number, z1: number): Item[] => extrude(plan.map(([x, y]) => [x, y, z0] as P3), [0, 0, z1 - z0])
/** A box with square corners, and the one upright edge you see at its front. */
function box(x: number, y: number, w: number, d: number, z0: number, z1: number): Item[] {
  return [...prism(rr(x, y, w, d, 0), z0, z1), { line: [iso([x + w, y + d, z1]), iso([x + w, y + d, z0])] }]
}
/** A thin line, or a closed outline, lying on a plane at height z. */
const mark = (plan: P2[], z: number, closed = false): Item => ({ line: plan.map(([x, y]) => iso([x, y, z])), closed })
/** A thin line through points anywhere. */
const line3 = (pts: P3[]): Item => ({ line: pts.map(iso) })
/** A solid dot of ink on a plane at height z: a lit light, or a dark hole. */
const dot = (cx: number, cy: number, r: number, z: number): Item => ({ line: circle(cx, cy, r, 16).map(([x, y]) => iso([x, y, z])), closed: true, fill: true })
/** The grip on the side of a round knob: upright lines on the half you can see. */
const knurl = (cx: number, cy: number, r: number, z0: number, z1: number, step = 22): Item[] => {
  const out: Item[] = []
  for (let a = -30; a <= 120; a += step) { const [x, y] = on(cx, cy, r, a); out.push(line3([[x, y, z0], [x, y, z1]])) }
  return out
}
/* a point on a circle in plan */
const on = (cx: number, cy: number, r: number, deg: number): P2 => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)]
/** A round knob: a cylinder. */
const cyl = (cx: number, cy: number, r: number, z0: number, z1: number) => prism(circle(cx, cy, r), z0, z1)
/** A keycap: a rounded block, with the smaller top face a cap has. */
const cap = (x: number, y: number, w: number, d: number, z0: number, z1: number, r = 1, inset = true): Item[] => {
  const i = Math.min(w, d) * 0.14
  return [...prism(rr(x, y, w, d, r), z0, z1), ...(inset ? [mark(rr(x + i, y + i, w - 2 * i, d - 2 * i, Math.max(r - i / 2, 0.3)), z1, true)] : [])]
}
/** A grid of caps, back to front so the nearer ones hide the farther. */
const caps = (cols: number, rows: number, x0: number, y0: number, pitch: number, size: number, z0: number, z1: number, r = 0.6, inset = false): Item[] => {
  const all: [number, number][] = []
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) all.push([x0 + i * pitch, y0 + j * pitch])
  return all.sort((a, b) => a[0] + a[1] - (b[0] + b[1])).flatMap(([x, y]) => cap(x, y, size, size, z0, z1, r, inset))
}
/** A wheel standing upright, its axle along y, showing above the plane at zp: the part of a circle in x and z above it,
    pushed along y by its thickness t. Ridges run across its rim. */
const wheelY = (cx: number, cz: number, r: number, zp: number, y: number, t: number): Item[] => {
  const a = Math.asin((zp - cz) / r), n = 24, rim: P3[] = []
  for (let i = 0; i <= n; i++) { const f = a + ((Math.PI - 2 * a) * i) / n; rim.push([cx + r * Math.cos(f), y, cz + r * Math.sin(f)]) }
  const ridges: Item[] = []
  for (let f = a + 0.25; f < (3 * Math.PI) / 4 - 0.1; f += 0.3) { const x = cx + r * Math.cos(f), z = cz + r * Math.sin(f); ridges.push(line3([[x, y, z], [x, y + t, z]])) }
  return [...extrude(rim, [0, t, 0]), ...ridges]
}
/** The same, its axle along x. */
const wheelX = (cy: number, cz: number, r: number, zp: number, x: number, t: number): Item[] => {
  const a = Math.asin((zp - cz) / r), n = 24, rim: P3[] = []
  for (let i = 0; i <= n; i++) { const f = a + ((Math.PI - 2 * a) * i) / n; rim.push([x, cy + r * Math.cos(f), cz + r * Math.sin(f)]) }
  const ridges: Item[] = []
  for (let f = a + 0.25; f < (3 * Math.PI) / 4 - 0.1; f += 0.3) { const y = cy + r * Math.cos(f), z = cz + r * Math.sin(f); ridges.push(line3([[x, y, z], [x + t, y, z]])) }
  return [...extrude(rim, [t, 0, 0]), ...ridges]
}

const PAPER = "var(--draw-paper, Canvas)"
/* line weights in screen pixels, the same at every size: the outline shows half of OUTLINE outside the shape, plus
   half the detail line, so about 2px; every inner line is 1px */
const OUTLINE = 3, DETAIL = 1

function render(items: Item[]) {
  /* fit the drawing into the 24-unit box with a margin of one unit, at its own scale */
  const all = items.flatMap((i) => ("face" in i ? i.face : i.line))
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1])
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const k = Math.min(22 / (x1 - x0), 22 / (y1 - y0))
  const fit = ([x, y]: P2) => `${(12 + (x - (x0 + x1) / 2) * k).toFixed(2)} ${(12 + (y - (y0 + y1) / 2) * k).toFixed(2)}`
  const d = (pts: P2[], closed: boolean) => `M${pts.map(fit).join("L")}${closed ? "Z" : ""}`
  const faces = items.filter((i): i is { face: P2[] } => "face" in i).map((i) => d(i.face, true))
  return (
    <>
      <g fill="currentColor" stroke="currentColor" strokeWidth={OUTLINE} strokeLinejoin="round">{faces.map((f, n) => <path key={n} d={f} vectorEffect="non-scaling-stroke" />)}</g>
      <g fill={PAPER}>{faces.map((f, n) => <path key={n} d={f} />)}</g>
      <g stroke="currentColor" strokeWidth={DETAIL} strokeLinejoin="round" strokeLinecap="round">
        {items.map((i, n) => "face" in i ? <path key={n} d={d(i.face, true)} fill={PAPER} vectorEffect="non-scaling-stroke" /> : <path key={n} d={d(i.line, !!i.closed)} fill={i.fill ? "currentColor" : "none"} vectorEffect="non-scaling-stroke" />)}
      </g>
    </>
  )
}

/* the Dial's scale: ticks round the knob, 270° from the lower left */
const ticks = (cx: number, cy: number, r1: number, r2: number, z: number, n = 7): Item[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((135 + (270 * i) / (n - 1)) * Math.PI) / 180
    return mark([[cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)], [cx + r2 * Math.cos(a), cy + r2 * Math.sin(a)]], z)
  })
const SOLIDS: Record<string, Item[]> = {
  /* a knob with a skirt on a plate, its pointer on top and its scale printed round it */
  dial: [
    ...prism(rr(0, 0, 20, 20, 3), 0, 1.5),
    ...ticks(10, 10, 7.4, 8.8, 1.5),
    ...prism(circle(10, 10, 6), 1.5, 3),
    ...prism(circle(10, 10, 4.6), 3, 7.5),
    mark([[10, 10], on(10, 10, 4.6, 225)], 7.5),
  ],
  /* a plate with a slot, and the cap across it with a groove on top */
  fader: [
    ...prism(rr(0, 0, 9, 24, 2), 0, 1.5),
    mark(rr(3.75, 2.5, 1.5, 19, 0.75), 1.5, true),
    ...box(1.5, 10, 6, 4, 1.5, 5),
    mark([[1.5, 12], [7.5, 12]], 5),
  ],
  /* a cap standing in its bed; its top is smaller than its foot */
  key: [
    ...prism(rr(0, 0, 18, 18, 4), 0, 1.5),
    ...prism(rr(2.5, 2.5, 13, 13, 2), 1.5, 6),
    mark(rr(4, 4, 10, 10, 1.5), 6, true),
  ],
  /* a thick square of rubber with soft corners, and a soft edge round its top */
  pad: [
    ...prism(rr(0, 0, 18, 18, 5), 0, 4.5),
    mark(rr(1.5, 1.5, 15, 15, 3.5), 4.5, true),
  ],
  /* a body with a screen set into its top, a wave on the screen and a row of lights */
  display: [
    ...prism(rr(0, 0, 24, 15, 2), 0, 3.5),
    mark(rr(2, 2, 20, 9, 1), 3.5, true),
    mark(Array.from({ length: 25 }, (_, i) => [4 + i * 0.66, 6.5 - 2.4 * Math.sin((i / 24) * Math.PI * 3)] as P2), 3.5),
    ...[5, 8, 11].map((x) => mark(circle(x, 13, 0.5, 12), 3.5, true)),
  ],
  /* the body, with a knob and two keys on its grid and a screw in each corner */
  case: [
    ...prism(rr(0, 0, 26, 16, 2.5), 0, 4),
    ...[[2, 2], [24, 2], [2, 14], [24, 14]].map(([x, y]) => mark(circle(x, y, 0.55, 10), 4, true)),
    ...prism(circle(7, 8, 3.6), 4, 7.5),
    mark([[7, 8], on(7, 8, 3.6, 225)], 7.5),
    ...prism(rr(13, 4.5, 4.5, 7, 1), 4, 6.5),
    ...prism(rr(18.5, 4.5, 4.5, 7, 1), 4, 6.5),
  ],
  /* ── the rest of the parts, A to Z ── */
  /* a plain raised panel in its slot, with a screw hole at each end, like a blanking plate in a rack */
  blank: [
    ...prism(rr(0, 0, 22, 14, 2.5), 0, 1.5),
    ...prism(rr(2, 2, 18, 10, 1), 1.5, 3.5),
    mark(circle(4, 7, 0.7, 12), 3.5, true), mark(circle(18, 7, 0.7, 12), 3.5, true),
  ],
  /* a pill of a cap with its label printed on top */
  button: [
    ...prism(rr(0, 0, 20, 8, 4), 0, 3.5),
    mark(rr(1.2, 1.2, 17.6, 5.6, 2.8), 3.5, true),
    mark([[6.5, 4], [13.5, 4]], 3.5),
  ],
  /* a body with a round tray in its top, the disc lying in it and a key in the corner */
  "disc-player": [
    ...prism(rr(0, 0, 22, 22, 3), 0, 4),
    mark(circle(10.5, 10.5, 8.5), 4, true),
    mark(circle(10.5, 10.5, 7.2), 4, true),
    mark(circle(10.5, 10.5, 2.2, 20), 4, true),
    dot(10.5, 10.5, 0.6, 4),
    ...cap(18, 18, 2.8, 2.8, 4, 5.2, 0.6, false),
  ],
  /* a knob with grip round its side and a dot on top, and no scale: it turns without end */
  encoder: [
    ...prism(rr(0, 0, 18, 18, 3), 0, 1.5),
    ...cyl(9, 9, 5, 1.5, 7.5),
    ...knurl(9, 9, 5, 1.5, 7.5),
    dot(...on(9, 9, 3.4, 225), 0.7, 7.5),
  ],
  /* a needle over a printed scale in a window */
  gauge: [
    ...prism(rr(0, 0, 24, 16, 2), 0, 3),
    mark(rr(2, 2, 20, 12, 1), 3, true),
    mark(Array.from({ length: 13 }, (_, i) => on(12, 13, 8.5, 210 + i * 10)), 3),
    ...Array.from({ length: 7 }, (_, i) => mark([on(12, 13, 8.5, 210 + i * 20), on(12, 13, 7.3, 210 + i * 20)], 3)),
    mark([[12, 13], on(12, 13, 9.4, 250)], 3),
    dot(12, 13, 0.8, 3),
  ],
  /* a panel cut with rows of holes */
  grille: [
    ...prism(rr(0, 0, 20, 20, 3), 0, 2),
    ...Array.from({ length: 25 }, (_, i) => dot(3.6 + (i % 5) * 3.2, 3.6 + Math.floor(i / 5) * 3.2, 0.75, 2)),
  ],
  /* a nut round a dark hole, with its name printed beside it */
  jack: [
    ...prism(rr(0, 0, 17, 12, 2), 0, 1.5),
    ...prism(Array.from({ length: 6 }, (_, i) => on(6, 6, 3.8, i * 60 + 30)), 1.5, 3),
    mark(circle(6, 6, 2.4, 24), 3, true),
    dot(6, 6, 1.6, 3),
    mark([[11.5, 5], [15, 5]], 1.5), mark([[11.5, 7], [14, 7]], 1.5),
  ],
  /* an octave of keys in their bed: the white keys one block with a line between each, the black keys standing
     higher at the back */
  keybed: [
    ...prism(rr(0, 0, 30, 15, 1.5), 0, 1.5),
    ...box(1.2, 1.2, 27.25, 12.6, 1.5, 3),
    ...Array.from({ length: 6 }, (_, i) => 1.2 + (i + 1) * 3.95 - 0.2).flatMap((x) => [mark([[x, 1.2], [x, 13.8]], 3), line3([[x, 13.8, 3], [x, 13.8, 1.5]])]),
    ...[0, 1, 3, 4, 5].flatMap((i) => box(1.2 + (i + 1) * 3.95 - 0.2 - 1.05, 1.2, 2.1, 7.2, 3, 4.6)),
  ],
  /* a light in its bezel, lit, its spill round it and its name beside it */
  lamp: [
    ...prism(rr(0, 0, 18, 10, 2), 0, 1.5),
    ...Array.from({ length: 8 }, (_, i) => mark([on(5, 5, 3.4, i * 45), on(5, 5, 4.3, i * 45)], 1.5)),
    ...cyl(5, 5, 2.4, 1.5, 2.6),
    dot(5, 5, 1.5, 2.6),
    mark([[10.5, 4], [15.5, 4]], 1.5), mark([[10.5, 6], [14, 6]], 1.5),
  ],
  /* a small screen with a bar of lit pixels */
  meter: [
    ...prism(rr(0, 0, 26, 10, 2), 0, 3),
    mark(rr(2, 2, 22, 6, 1), 3, true),
    ...Array.from({ length: 10 }, (_, i) => i < 6
      ? { line: rr(3.4 + i * 1.8, 4.2, 1.4, 1.6, 0.2, 1).map(([x, y]) => iso([x, y, 3])), closed: true, fill: true } as Item
      : mark(rr(3.4 + i * 1.8, 4.2, 1.4, 1.6, 0.2, 1), 3, true)),
  ],
  /* ink on a case: a title, and a line that groups what sits under it */
  print: [
    ...prism(rr(0, 0, 24, 16, 2), 0, 1.5),
    mark([[3, 4], [12, 4]], 1.5), mark([[3, 5.8], [8, 5.8]], 1.5),
    mark([[3, 10], [3, 9], [21, 9], [21, 10]], 1.5),
    mark([[4, 12.5], [8, 12.5]], 1.5), mark([[10, 12.5], [14, 12.5]], 1.5), mark([[16, 12.5], [20, 12.5]], 1.5),
  ],
  /* a plinth, the platter and record on it, and the arm reaching in from the corner */
  "record-player": [
    ...prism(rr(0, 0, 26, 22, 2), 0, 3),
    ...cyl(11, 11, 9, 3, 4.2),
    mark(circle(11, 11, 6.5), 4.2, true),
    mark(circle(11, 11, 2.6, 24), 4.2, true),
    dot(11, 11, 0.5, 4.2),
    ...cyl(23, 4, 1.6, 3, 5),
    line3([[23, 4, 5.2], [19, 12, 5.2], [16.5, 14.5, 4.6]]),
    ...cap(15.2, 13.6, 2.2, 2.2, 4.4, 5.2, 0.4, false),
  ],
  /* a long strip set in its case, and a dot where the finger is */
  ribbon: [
    ...prism(rr(0, 0, 28, 7, 2.5), 0, 1.5),
    mark(rr(1.8, 1.8, 24.4, 3.4, 1.7), 1.5, true),
    dot(17, 3.5, 0.9, 1.5),
  ],
  /* a thumbwheel standing out of its slot, and the window the options roll past */
  roller: [
    ...prism(rr(0, 0, 18, 14, 2), 0, 1.5),
    mark(rr(1.2, 4, 8.6, 6, 0.6), 1.5, true),
    ...wheelY(5.5, -1.5, 4.8, 1.5, 4.5, 5),
    mark(rr(11.5, 3, 4.5, 8, 0.8), 1.5, true),
    mark([[12.3, 5.5], [15.2, 5.5]], 1.5), mark([[12.3, 7], [15.2, 7]], 1.5), mark([[12.3, 8.5], [15.2, 8.5]], 1.5),
  ],
  /* a screw head with its cross, set in its cell */
  screw: [
    ...prism(rr(0, 0, 14, 14, 2.5), 0, 1),
    ...cyl(7, 7, 4.5, 1, 2.6),
    mark(circle(7, 7, 3.6), 2.6, true),
    mark([[5, 7], [9, 7]], 2.6), mark([[7, 5], [7, 9]], 2.6),
  ],
  /* a row of keys in one bed; the chosen one keeps its light lit */
  segmented: [
    ...prism(rr(0, 0, 30, 11.5, 2), 0, 1.5),
    ...[1.75, 10.75, 19.75].flatMap((x, i) => [...cap(x, 1.75, 8, 8, 1.5, 3.8), i === 1 ? dot(x + 4, 3.9, 0.75, 3.8) : mark(circle(x + 4, 3.9, 0.75, 12), 3.8, true)]),
  ],
  /* a bar knob on a round base, pointing to one of its positions */
  selector: [
    ...prism(rr(0, 0, 20, 20, 3), 0, 1.5),
    ...[150, 210, 270, 330, 30].map((a) => a === 270 ? dot(...on(10, 10, 8.3, a), 0.6, 1.5) : mark(circle(...on(10, 10, 8.3, a), 0.6, 12), 1.5, true)),
    ...cyl(10, 10, 5, 1.5, 3),
    ...prism(rr(8.6, 3.8, 2.8, 12.4, 1.4), 3, 7),
    mark([[10, 10], [10, 4.8]], 7),
  ],
  /* a window of printed scales, and the pointer across it */
  "slide-rule": [
    ...prism(rr(0, 0, 28, 10, 2), 0, 3),
    mark(rr(2, 2, 24, 6, 1), 3, true),
    ...Array.from({ length: 21 }, (_, i) => mark([[3.5 + i * 1.05, 3], [3.5 + i * 1.05, i % 5 === 0 ? 4.4 : 3.7]], 3)),
    mark([[3.5, 6], [24.5, 6]], 3),
    mark([[16, 2], [16, 8]], 3),
  ],
  /* a square cap in a channel, at the first of its positions */
  "slide-switch": [
    ...prism(rr(0, 0, 17, 10, 2), 0, 1.5),
    mark(rr(2, 3.2, 13, 3.6, 0.6), 1.5, true),
    ...[3.9, 8.5, 13.1].map((x) => mark([[x, 1], [x, 2]], 1.5)),
    ...cap(2.4, 3, 3.6, 4, 1.5, 4.5, 0.6, false),
  ],
  /* a mat, and a small instrument sitting on it */
  stage: [
    ...prism(rr(0, 0, 30, 22, 3), 0, 0.8),
    ...prism(rr(8, 6, 14, 9, 1.5), 0.8, 3.6),
    mark(circle(11.5, 10.5, 1.6, 20), 3.6, true), mark(circle(16, 10.5, 1.6, 20), 3.6, true),
  ],
  /* a cap on a stem, rising from its boot in a round gate */
  stick: [
    ...prism(rr(0, 0, 18, 18, 3), 0, 1.5),
    mark(circle(9, 9, 6.5), 1.5, true),
    ...cyl(9, 9, 4.5, 1.5, 2.5),
    ...cyl(9, 9, 1, 2.5, 5.5),
    ...cyl(9, 9, 3.6, 5.5, 7),
    mark(circle(9, 9, 2.6), 7, true),
  ],
  /* a round cap at the end of its channel, on */
  switch: [
    ...prism(rr(0, 0, 17, 9, 2), 0, 1.5),
    mark(rr(2, 2.5, 13, 4, 2), 1.5, true),
    ...cyl(12.5, 4.5, 2.6, 1.5, 4),
    mark(circle(12.5, 4.5, 1.6, 20), 4, true),
  ],
  /* a cap in its bed with its light lit: a latching key */
  toggle: [
    ...prism(rr(0, 0, 18, 18, 4), 0, 1.5),
    ...prism(rr(2.5, 2.5, 13, 13, 2), 1.5, 6),
    mark(rr(4, 4, 10, 10, 1.5), 6, true),
    dot(9, 6.2, 1, 6),
  ],
  /* a wheel standing in a long slot, ridged across its rim */
  wheel: [
    ...prism(rr(0, 0, 10, 20, 2), 0, 1.5),
    mark(rr(2.4, 2, 5.2, 16, 1), 1.5, true),
    ...wheelX(10, -3, 8.5, 1.5, 3, 4),
  ],

  /* ── the blocks ── */
  /* a typing keyboard: rows of small caps and a long space bar */
  keyboard: [
    ...prism(rr(0, 0, 32, 14, 2), 0, 1.5),
    ...caps(11, 3, 1.3, 1.3, 2.75, 2.35, 1.5, 2.8, 0.5),
    ...[[1.3, 2.35], [4.05, 2.35], [6.8, 2.35]].flatMap(([x, w]) => cap(x, 9.55, w, 2.35, 1.5, 2.8, 0.5, false)),
    ...cap(9.55, 9.55, 13.4, 2.35, 1.5, 2.8, 0.5, false),
    ...[[23.7, 2.35], [26.45, 2.35], [29.2, 1.5]].flatMap(([x, w]) => cap(x, 9.55, w, 2.35, 1.5, 2.8, 0.5, false)),
  ],
  /* a numeric keypad: keys in a grid of four by five */
  keypad: [
    ...prism(rr(0, 0, 20, 25, 2), 0, 1.5),
    ...caps(4, 5, 1.3, 1.3, 4.6, 4, 1.5, 3.3, 0.8),
  ],
  /* a grid of dish keys on a dark case */
  "pad-bank": [
    ...prism(rr(0, 0, 24, 24, 2.5), 0, 1.5),
    ...caps(4, 4, 1.4, 1.4, 5.4, 4.8, 1.5, 3, 1.2, true),
  ],
  /* rows of rubber keys for the steps, a few of them lit */
  "step-grid": [
    ...prism(rr(0, 0, 34, 18, 2), 0, 1.5),
    ...caps(8, 4, 1.3, 1.3, 4, 3.4, 1.5, 2.8, 0.7),
    ...[[0, 0], [4, 0], [2, 1], [6, 1], [0, 2], [3, 3], [7, 3]].map(([i, j]) => dot(3 + i * 4, 3 + j * 4, 0.55, 2.8)),
  ],
}

/** Whether a part has a drawing yet. */
export const hasDrawing = (id: string) => id in SOLIDS
/** Every part and block with a drawing, for the lab's sheet. */
export const DRAWN = Object.keys(SOLIDS)

/** A part's drawing, sized by its container (1em by default). Set --draw-paper to the colour behind it. */
export function Drawing({ id, className }: { id: string; className?: string }) {
  if (!hasDrawing(id)) return null
  return <svg viewBox="0 0 24 24" aria-hidden className={className} width="1em" height="1em">{render(SOLIDS[id])}</svg>
}
