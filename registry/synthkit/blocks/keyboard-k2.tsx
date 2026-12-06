import * as React from "react"
import { SynthKit, type Material, type Color, type At, type Span } from "@/lib/synthkit"
import { Key, Toggle } from "@/components/synthkit/key"
import { Dial } from "@/components/synthkit/dial"
import { Display } from "@/components/synthkit/display"
import { Case, Pocket } from "@/components/synthkit/case"
import { Glyph } from "@/lib/glyphs"

/* IN-K2: a 75% staggered keyboard on the SynthKit grid, on sculpt caps.
   Nothing breaks the grid: widths are fractional spans in quarter units, positions are `at` in u.
   Office alphas, Field modifiers and one landmark colour, Brick, on Return and the knob.
   Legends are lowercase words, printed at the top of the cap. */
type K = { x: number; y: number; legend: React.ReactNode; w?: number; key?: string; out?: string; m?: Material; a?: Color; caps?: boolean; name?: string }
const ALPHA: Material = "office"
const MOD: Material = "field"
const MARK: Color = "brick"
const keys: K[] = []
const add = (y: number, x: number, legend: React.ReactNode, o: Partial<K> = {}) => keys.push({ x, y, legend, ...o })

// F row: Esc · F1–F4 · F5–F8 · F9–F12 · Del, in groups with ¼u gaps; the knob sits in the nav column
add(1, 0, "esc", { key: "Escape", m: MOD })
// F keys: plain numbers, the whole row in the modifier colour
for (let i = 0; i < 12; i++) add(1, 1.25 + i + Math.floor(i / 4) * 0.25, `f${i + 1}`, { m: MOD, name: `F${i + 1}` })
add(1, 14, "del", { key: "Delete", m: MOD })
// number row
add(2, 0, ["~", "`"], { key: "`", out: "`", m: MOD })
"!@#$%^&*()".split("").forEach((s, i) => add(2, 1 + i, [s, String((i + 1) % 10)], { key: String((i + 1) % 10), out: String((i + 1) % 10) }))
add(2, 11, ["_", "-"], { key: "-", out: "-" }); add(2, 12, ["+", "="], { key: "=", out: "=" })
add(2, 13, "back", { w: 2, key: "Backspace", m: MOD }); add(2, 15.25, "home", { key: "Home", m: MOD })
// tab row
add(3, 0, "tab", { w: 1.5, m: MOD })
"qwertyuiop".split("").forEach((c, i) => add(3, 1.5 + i, c.toUpperCase(), { key: c, out: c }))
add(3, 11.5, ["{", "["], { key: "[", out: "[" }); add(3, 12.5, ["}", "]"], { key: "]", out: "]" })
add(3, 13.5, ["|", "\\"], { w: 1.5, key: "\\", out: "\\" }); add(3, 15.25, "pg up", { key: "PageUp", m: MOD })
// home row
add(4, 0, "caps", { w: 1.75, m: MOD, caps: true })
"asdfghjkl".split("").forEach((c, i) => add(4, 1.75 + i, c.toUpperCase(), { key: c, out: c }))
add(4, 10.75, [":", ";"], { key: ";", out: ";" }); add(4, 11.75, ["\"", "'"], { key: "'", out: "'" })
add(4, 12.75, "return", { w: 2.25, key: "Enter", out: "\n", a: MARK, name: "Return" }); add(4, 15.25, "pg dn", { key: "PageDown", m: MOD })
// shift row
add(5, 0, "shift", { w: 2.25, key: "Shift", m: MOD })
"zxcvbnm".split("").forEach((c, i) => add(5, 2.25 + i, c.toUpperCase(), { key: c, out: c }))
add(5, 9.25, ["<", ","], { key: ",", out: "," }); add(5, 10.25, [">", "."], { key: ".", out: "." }); add(5, 11.25, ["?", "/"], { key: "/", out: "/" })
add(5, 12.25, "shift", { w: 1.75, key: "Shift", m: MOD }); add(5, 14, <Glyph name="up" />, { key: "ArrowUp", m: MOD, name: "Up" })
// bottom row
add(6, 0, "ctrl", { w: 1.25, key: "Control", m: MOD }); add(6, 1.25, "opt", { w: 1.25, key: "Alt", m: MOD }); add(6, 2.5, "cmd", { w: 1.25, key: "Meta", m: MOD })
add(6, 3.75, "", { w: 6.25, key: "Space", out: " " })
add(6, 10, "cmd", { w: 1.25, key: "Meta", m: MOD }); add(6, 11.25, "fn", { w: 1.25, m: MOD })
add(6, 13, <Glyph name="left" />, { key: "ArrowLeft", m: MOD, name: "Left" }); add(6, 14, <Glyph name="down" />, { key: "ArrowDown", m: MOD, name: "Down" }); add(6, 15, <Glyph name="right" />, { key: "ArrowRight", m: MOD, name: "Right" })

const noFocus = (e: React.MouseEvent) => e.preventDefault()
/* the bed is cut into pockets: the F-row groups, the main block (with ↑ beside the right shift),
   the nav column and the ← ↓ → cluster each sit in their own, with case between them and a strip of case under the F row. Rows below the
   F row start a quarter unit lower to make that strip. Each pocket is [column, row, columns, rows] on the case. */
const POCKETS: [number, number, number, number][] = [
  [1, 1, 1, 1], [2.25, 1, 4, 1], [6.5, 1, 4, 1], [10.75, 1, 4, 1], [15, 1, 1, 1],
  [1, 2.25, 15, 4], [1, 2.25, 12.5, 5],
  [16.25, 2.25, 1, 3],
  [14, 6.25, 3, 1],
]
/* Each key is written inside the pocket it sits in, placed from that pocket's own corner. */
const IN_POCKET: (K & { at: At })[][] = POCKETS.map(() => [])
for (const k of keys) {
  const x = k.x + 1, y = k.y === 1 ? 1 : k.y + 0.25, cx = x + (k.w ?? 1) / 2, cy = y + 0.5
  const i = POCKETS.findIndex(([px, py, pw, ph]) => cx > px && cx < px + pw && cy > py && cy < py + ph)
  IN_POCKET[i].push({ ...k, at: `${x - POCKETS[i][0] + 1},${y - POCKETS[i][1] + 1}` })
}
type Cap = { profile?: "round" | "sculpt" | "dish"; legendAt?: "center" | "top" | "corner" }
/* Memoised so typing re-renders only the display, not the keys. */
const K2Keys = React.memo(function K2Keys({ keys, caps, setCaps, onType, profile, legendAt }: { keys: (K & { at: At })[]; caps: boolean; setCaps: (v: boolean) => void; onType: (k: K) => void } & Cap) {
  return (
    <>
      {keys.map((k, i) => {
        const common = { at: k.at, span: `${k.w ?? 1}x1` as Span, material: k.m ?? ALPHA, color: k.a, legend: k.legend, profile, legendAt,
          "aria-label": k.name ?? (typeof k.legend === "string" && k.legend ? k.legend : Array.isArray(k.legend) ? `${k.legend[1]}` : (k.key ?? "Space")), onMouseDown: noFocus }
        return k.caps
          ? <Toggle key={i} {...common} tone="mode" pressed={caps} onPressedChange={setCaps} />
          : <Key key={i} {...common} shortcut={k.key} onClick={() => onType(k)} />
      })}
    </>
  )
})

/* The legends say what each key types, so the shortcut glyph would repeat them; the screen's caret blinks. React
   puts this in the head once. */
const CSS = `.kbd .sk-sc{display:none}
.kbd-caret{animation:kbd-blink 1s steps(1) infinite;will-change:opacity;color:var(--sk-active);margin-left:.05em}
@keyframes kbd-blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){.kbd-caret{animation:none}}`
export function Keyboard2({ profile = "sculpt", legendAt }: Cap = {}) {
  const [text, setText] = React.useState("")
  const [caps, setCaps] = React.useState(false)
  const [vol, setVol] = React.useState(60)
  const type = (k: K) => {
    if (k.key === "Backspace") return setText((t) => t.slice(0, -1))
    if (k.key === "Escape" || k.key === "Delete") return setText("")
    if (k.out == null) return
    const ch = k.out === "\n" ? " ⏎ " : caps ? k.out.toUpperCase() : k.out
    setText((t) => (t + ch).slice(-200))
  }
  const typeRef = React.useRef(type)
  typeRef.current = type
  const onType = React.useCallback((k: K) => typeRef.current(k), [])
  return (
    <div className="flex flex-col items-center gap-3" style={{ ["--sk-u" as any]: "50px" }}>
      <style href="sk-k2" precedence="default">{CSS}</style>
      <Case cols={16.25} rows={6.25} aria-label="IN-K2 keyboard" className="kbd">
        {POCKETS.map(([x, y, w, h], i) => (
          <Pocket key={i} at={`${x},${y}`} span={`${w}x${h}`}>
            <K2Keys keys={IN_POCKET[i]} caps={caps} setCaps={setCaps} onType={onType} profile={profile} legendAt={legendAt} />
          </Pocket>
        ))}
        <Dial at="16.25,1" flush color={MARK} cap={MARK} min={0} max={100} value={vol} onValueChange={setVol} aria-label="Volume" />
      </Case>
      <SynthKit style={{ ["--sk-u" as any]: "46px" }}>
        <Display span="10x1" label={`Typed${caps ? " · caps" : ""}`} value={<>{text.length ? text.slice(-40) : "TYPE ON YOUR KEYBOARD"}{text.length > 0 && <span className="kbd-caret">▍</span>}</>}
          status={[{ label: `Vol ${vol}`, tone: "ok", on: true }]} />
      </SynthKit>
    </div>
  )
}
