import * as React from "react"
import { SynthKit, type Density } from "@/lib/synthkit"
import { PageHead, H2, P, Code, Preview, Props } from "@docs/page"
import { Recorder } from "@/components/synthkit/kits/recorder"
import { Case } from "@/components/synthkit/case"
import { Display } from "@/components/synthkit/display"
import { Gauge } from "@/components/synthkit/gauge"
import { SlideRule } from "@/components/synthkit/slide-rule"

export function Tokens() {
  const DEF = { seam: 2, frame: 16, radius: 8, smoothing: 60, bezel: 9, density: "default" as Density }
  const [t, setT] = React.useState(DEF)
  const U = { compact: 56, default: 72, large: 88 }[t.density]
  const css = `:root {
  --sk-u: ${U}px;
  --sk-seam: ${t.seam}px;
  --sk-frame: ${t.frame}px;
  --sk-radius: ${t.radius}px;
  --sk-smoothing: ${t.smoothing / 100};
  --sk-bezel: ${t.bezel / 100};
}`
  const style = { "--sk-seam": `${t.seam}px`, "--sk-frame": `${t.frame}px`, "--sk-radius": `${t.radius}px`, "--sk-smoothing": t.smoothing / 100, "--sk-bezel": t.bezel / 100 } as React.CSSProperties
  const sliders = [["seam", "Seam", 0, 12, "px"], ["frame", "Frame", 0, 48, "px"], ["radius", "Radius", 4, 24, "px"], ["smoothing", "Smoothing", 0, 100, "%"], ["bezel", "Bezel", 0, 30, "%"]] as const
  return (
    <>
      <PageHead title="Tokens" lede="Tokens are the CSS custom properties you can set. Six of them set the size and shape of the parts, from the cell to the bezel round a screen." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 my-6">
        {sliders.map(([k, l, mn, mx, u]) => (
          <label key={k} className="block rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-3">
            <span className="flex justify-between text-[13.5px] mb-1.5"><span>{l}</span><span className="font-mono text-[var(--ink2)]">{t[k]}{u}</span></span>
            <input type="range" min={mn} max={mx} value={t[k]} onChange={(e) => setT((v) => ({ ...v, [k]: +e.target.value }))} className="w-full accent-[var(--sk-active)]" />
          </label>
        ))}
        <label className="flex justify-between items-center rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-3 text-[13.5px]">Density
          <select value={t.density} onChange={(e) => setT((v) => ({ ...v, density: e.target.value as Density }))} className="rounded-lg border border-[var(--line)] bg-[var(--bg)] px-2 py-1">
            <option value="compact">Compact · 56</option><option value="default">Default · 72</option><option value="large">Large · 88</option>
          </select></label>
        <button type="button" onClick={() => setT(DEF)} className="rounded-2xl border border-[var(--line)] px-4 py-3 text-[13.5px] text-[var(--ink2)] hover:text-[var(--ink)] text-left focus-visible:outline-2 focus-visible:outline-[var(--sk-active)]">Reset to defaults</button>
      </div>
      <SynthKit material="studio" density={t.density}><Preview minH={420} lang="css" code={css} style={style}><div className="flex flex-col items-center gap-6"><Recorder scene={null} />
        {/* the Recorder's screen is flush, so the bezel shows on these three */}
        <Case cols={9.5} rows={2} aria-label="Screens"><Display at="1,1" span="3x2" label="Track 1" value="00:42" /><Gauge at="4.25,1" span="2x2" value={-3} label="Level" /><SlideRule at="6.5,1" span="4x2" bands={[{ label: "FM", marks: [88, 98, 108] }, { label: "AM", marks: [53, 100, 160] }]} value={40} /></Case></div></Preview></SynthKit>
      <H2 id="defaults">Defaults</H2>
      <Props head={["Token", "Default", "Range", "Use it for"]} rows={[
        ["--sk-u", "72px", "56 · 72 · 88", "The size of one cell. Density sets it."],
        ["--sk-seam", "2px", "0–12px", "The gap between parts on a case."],
        ["--sk-frame", "2 × radius (16px)", "0–48px", "The even border of a case round its bed. The case's corner is the bed's corner plus the frame, so a wider frame rounds it more."],
        ["--sk-radius", "8px", "4–24px", "A part's corner. Outer corners grow by the gap, so they stay concentric."],
        ["--sk-smoothing", "0.6", "0–1", "Corner smoothing. Without corner-shape, corners are plain round."],
        ["--sk-bezel", "0.09", "0–0.3", "The surround round a screen's glass, as a fraction of a cell."],
      ]} />
      <Code lang="css" file="globals.css">{css}</Code>
      <H2 id="all">All tokens</H2>
      <P>A length takes its unit, such as 24px: a bare number is ignored.</P>
      <Props head={["Token", "Type", "Default", "Use it for"]} rows={[
        ["--sk-u", "length", "72px", "The size of one cell. Density sets it to 56, 72 or 88px."],
        ["--sk-seam", "length", "2px", "The gap between parts, and the bed's margin on a case."],
        ["--sk-frame", "length", "2 × radius", "The case's frame round the bed. It is twice the radius unless you set it, so it stays in proportion as corners change. The case's corner is the bed's corner plus the frame, so the two stay concentric: set the frame to the margin you want round the parts, and the corner follows."],
        ["--sk-smoothing", "0–1", ".6", "Corner smoothing. 0.6 matches Corner smoothing at 60% in Figma."],
        ["--sk-radius", "length", "8px", "The corner radius of a part. Each container works its corner out from it: a container's corner is the corner inside it plus the gap, so the two stay concentric. A card of your own round parts takes this radius plus its padding."],
        ["--sk-bezel", "number", ".09", "The surround between the glass and the body's edge on a Display, SlideRule and Gauge, as a fraction of a cell, so it keeps its proportion at every density. Set it on one part with style to change only that part. A flush Display has none."],
        ["--sk-sun", "angle", "315deg", "Where the sun is, as a compass angle. 0 is the top, 90 the right and 315 the top left. Read it in your own CSS."],
        ["--sk-canvas", "color", "#e7e4df", "The colour of the surface a part sits on. The part's well is a dark tone of it. A Case sets it to its bed's colour."],
        ["--sk-canvas-ink", "color", "from canvas", "Ink for print on the page, such as a Meter's label off a case. It is dark on a light canvas and light on a dark one. It follows --sk-canvas."],
        ["--sk-well", "percent", "30%", "How far the well darkens the canvas. 10% is a soft dent, 60–80% looks like shadow and 90% or more is a void."],
        ["--sk-depth", "number", "1", "How far shadows reach."],
        ["--sk-font", "font-family", "Archivo", "The face for legends, nameplates and the Button."],
        ["--sk-font-print", "font-family", "Archivo", "The face for words printed in capitals, such as labels, captions, Selector positions and rule titles."],
        ["--sk-font-print-width", "percent", "100%", "How wide print is. Above 100%, Archivo is set expanded, and long labels may not fit a one-cell part. A font without a width axis ignores it."],
        ["--sk-font-mono", "font-family", "Azeret Mono", "The face for scales, values and shortcuts."],
        ["--sk-font-numerals", "font-family", "Major Mono Display", "The face for a Display's numbers on the vector and glass faces. The vfd and lcd faces draw their own, and mono uses the screen face."],
        ["--sk-font-screen", "font-family", "Doto", "The dot-matrix face on a mono Display and the Meter's reading."],
        ["--sk-text-shortcut", "number", ".11", "Type size as a fraction of the cell, never under 10px: the shortcut in a key's corner and a SlideRule's names and marks."],
        ["--sk-text-label", "number", ".125", "Printed labels, such as a Dial's name. Never under 10px."],
        ["--sk-text-value", "number", ".14", "Values, and both lines of a two-line legend. Never under 10px."],
        ["--sk-text-word", "number", ".16", "Legends of two or more characters, and a Print subtitle. Never under 10px."],
        ["--sk-text-control", "number", ".2", "The Button's word, the Roller's figure and Print body text. Never under 13px."],
        ["--sk-text-glyph", "number", ".26", "Single-character legends. Never under 12px."],
        ["--sk-text-name", "number", ".5", "A Print name."],
      ]} />
    </>
  )
}
