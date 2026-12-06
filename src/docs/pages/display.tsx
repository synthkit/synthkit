import * as React from "react"
import { Display, DISPLAY_SCENES, DISPLAY_SCENE_INFO, type DisplayFace } from "@/components/synthkit/display"
import { Case } from "@/components/synthkit/case"
import USAGE from "@docs/usage/display.tsx?raw"
import { ComponentPage } from "@docs/part-page"
import { Toggle } from "@/components/synthkit/key"
import { Selector } from "@/components/synthkit/selector"
import { Glyph } from "@/lib/glyphs"
import { useGroove } from "@/components/synthkit/kits/groove"
import { BarChoice, H2, H3, P, Preview, Props } from "@docs/page"

/** The four sizes every face's scene is shown at, one of each shape: short, long, wide and tall. */
const FACE_CODE = `<Display span="2.5x1" label="Tempo" value="124.0" unit="BPM" />
<Display face="vfd" span="2.5x1" label="Tempo" value="124.0" unit="BPM" />
<Display face="lcd" span="2.5x1" label="BPM" value="124.0" status={[{ label: "Recording", icon: "record", on: true }, { label: "Playing", icon: "play", on: true }]} />
<Display face="vector" span="2.5x1" label="Tempo" value="124.0" unit="BPM" />
<Display face="glass" span="2.5x1" label="Tempo" value="124" unit="BPM" />`
const FACES_NODE = <>
  <Display span="2.5x1" label="Tempo" value="124.0" unit="BPM" />
  <Display face="vfd" span="2.5x1" label="Tempo" value="124.0" unit="BPM" />
  <Display face="lcd" span="2.5x1" label="BPM" value="124.0" status={[{ label: "Recording", icon: "record", on: true }, { label: "Playing", icon: "play", on: true }]} />
  <Display face="vector" span="2.5x1" label="Tempo" value="124.0" unit="BPM" />
  <Display face="glass" span="2.5x1" label="Tempo" value="124" unit="BPM" />
</>

/* The lead demo plays: the long key runs the docs' loop and the screen shows where it is, as bar, beat and sixteenth.
   The Selector turns the screen through its five faces while it runs. */
/* the short names sit at the two ends of the Selector's arc, where a position has least room for its print */
const FACE_NAMES: { value: DisplayFace; label: string }[] = [{ value: "lcd", label: "LCD" }, { value: "mono", label: "Mono" }, { value: "vector", label: "Vector" }, { value: "glass", label: "Glass" }, { value: "vfd", label: "VFD" }]
function Transport() {
  const [playing, setPlaying] = React.useState(false)
  const [face, setFace] = React.useState<DisplayFace>("mono")
  const { step, bar, beat } = useGroove({ playing })
  const position = playing && step >= 0 ? `${bar}.${beat}.${(step % 4) + 1}` : "1.1.1"
  return (
    <Case cols={7} rows={3} aria-label="Transport">
      <Display at="1,1" span="4x2" face={face} label="Bar" value={position} unit="126 BPM"
        status={[{ label: "Play", icon: "play", tone: "ok", on: playing }]} />
      <Toggle at="1,3" span="4x1" legend={<Glyph name="play" />} aria-label="Play" tone="ok" pressed={playing} onPressedChange={setPlaying} />
      <Selector at="5,1" label="Face" options={FACE_NAMES} value={face} onValueChange={(v) => setFace(v as DisplayFace)} />
    </Case>
  )
}

const SCENE_SIZES = ["2x1", "4x1", "3x2", "2x3"] as const
/** Every scene at four sizes, on one face at a time. */
function SceneGallery() {
  const [face, setFace] = React.useState<"mono" | "vfd" | "lcd" | "vector" | "glass">("mono")
  return <>
    <div style={{ margin: "8px 0 4px" }}><BarChoice label="Face" options={["mono", "vfd", "lcd", "vector", "glass"] as const} value={face} onChange={setFace} /></div>
    {DISPLAY_SCENES.map((sc) => (
      <React.Fragment key={sc}>
        <H3 id={`scene-${sc}`}>{DISPLAY_SCENE_INFO[sc].name}</H3>
        <Preview minH={200} code={SCENE_SIZES.map((sp) => `<Display${face === "mono" ? "" : ` face="${face}"`} scene="${sc}" span="${sp}" />`).join("\n")}>
          {SCENE_SIZES.map((sp) => <Display key={`${face}${sp}`} face={face} scene={sc} span={sp} />)}
        </Preview>
      </React.Fragment>
    ))}
  </>
}

export const DisplayPage = () => ComponentPage({
  use: [
    "Use it to show a value and what the instrument is doing, such as a time or a level.",
    "Choose a face for the instrument's character.",
    "For progress, use a Meter.",
  ],
  anatomy: [
    ["Body", "The bezel round the screen, in the part's material. Night by default. Its width is the [`--sk-bezel`](tokens#all) token."],
    ["Glass", "The screen. Its `face` sets how it looks, such as unlit dots or ghosted segments."],
    ["Label", "Small type naming the value. On a `vfd` or `lcd` face, it is printed on the glass."],
    ["Value", "The one large value, with its unit."],
    ["Status", "Named indicators that light when on. Each face draws them in its own way."],
    ["Scene", "One of our animated views, in place of a readout. It lays itself out for the screen's shape. An empty screen is dark."],
  ],
  spans: ["4x1", "2 or more cells wide, 1 or more tall. A mono screen with graphics needs 2 rows. Under 2 cells wide, the label and value are cut off."],
  title: "Display", lede: "A Display is a screen set into a body. Its face picks the screen's technology, from a dot-matrix screen to a colour screen with moving widgets.",
  builtOn: "role=group", install: "display",
  usage: { file: "tempo-readout.tsx", code: USAGE },
  main: { minH: 320, node: <Transport />, code: `const [playing, setPlaying] = React.useState(false)
const [face, setFace] = React.useState("mono")
const { step, bar, beat } = useGroove({ playing })
const position = playing && step >= 0 ? \`\${bar}.\${beat}.\${(step % 4) + 1}\` : "1.1.1"

<Case cols={7} rows={3} aria-label="Transport">
  <Display at="1,1" span="4x2" face={face} label="Bar" value={position} unit="126 BPM"
    status={[{ label: "Play", icon: "play", tone: "ok", on: playing }]} />
  <Toggle at="1,3" span="4x1" legend={<Glyph name="play" />} aria-label="Play" tone="ok" pressed={playing} onPressedChange={setPlaying} />
  <Selector at="5,1" label="Face" value={face} onValueChange={setFace}
    options={[{ value: "lcd", label: "LCD" }, { value: "mono", label: "Mono" }, { value: "vector", label: "Vector" }, { value: "glass", label: "Glass" }, { value: "vfd", label: "VFD" }]} />
</Case>` },
  play: "Press the long key to play a loop. The screen counts its bar, beat and sixteenth. Turn Face to see the same screen in each of its five faces.",
  examples: [
    { title: "Size", text: "Use `span` for its size. The value's type scales with the screen.", node: <><Display span="2x1" label="BPM" value="120" />
<Display span="4x1" label="Track" value="00:42.0" /></> },
    { title: "Fields", text: "Use `fields` on a `vfd` face for several readouts side by side. Each prints its label above it.", node: <><Display face="vfd" tint="red" span="5x1" fields={[{ label: "Track", value: "03" }, { label: "Index", value: "01" }, { label: "Time", value: "12:48" }]} /></> },
    { title: "Graphics", text: "On a mono screen, put graphics between the label and the value as children. An SVG drawn in `currentColor` takes the screen's ink, like this row of steps; give the display two rows or more. To draw the whole screen yourself, on any face, use `screen`: an SVG, a canvas or HTML fills the glass on plain black, with its own light and colour.", node: <><Display span="4x2" label="Pattern 1" value="124.0" unit="BPM">
  <svg viewBox="0 0 160 12" width="100%" fill="currentColor" stroke="currentColor" aria-hidden>
    {Array.from({ length: 16 }, (_, i) => (
      <rect key={i} x={i * 10 + 1} y={1} width={8} height={10} rx={1} fillOpacity={[0, 4, 6, 10, 12].includes(i) ? 1 : 0} strokeWidth={1.5} />
    ))}
  </svg>
</Display>
<Display span="4x2" screen={
  <svg viewBox="0 0 200 100" width="100%" height="100%" preserveAspectRatio="none" aria-label="Waveform">
    <path d="M0 50 Q12 8 25 50 T50 50 T75 50 T100 50 T125 50 T150 50 T175 50 T200 50" fill="none" stroke="#7fd4c1" strokeWidth="2" />
  </svg>
} /></> },
    { title: "Tint and tone", text: "Use `tint` for the screen's colour; each face comes in its own tints, listed under [Faces](display#faces). Use `tone` to colour the value, only for state such as recording, as on the last screen.", node: <><Display tint="amber" label="Cutoff" value="2.40" unit="kHz" />
<Display face="vfd" tint="cyan" label="Tempo" value="120.0" unit="BPM" />
<Display face="glass" span="3x2" tint="violet" label="Tempo" value="124" unit="BPM" />
<Display face="vfd" span="3x1" label="Recording" value="0:42" tone="alert" /></> },
    { title: "Status", text: "Use `status` for named [indicators](glossary#indicator), small lights on the screen. Each lights in its tone while its `on` is true. On an `lcd` face, give each an `icon`, such as record or loop, to draw it round the counter. A screen reader hears each label.", node: <><Display span="3x1" label="Track 1" value="00:42" status={[{ label: "Rec", tone: "alert", on: true }, { label: "Loop", tone: "attention" }]} />
<Display face="lcd" span="3x1" label="Bar" value="3.1.1" status={[{ label: "Recording", icon: "record", on: true }, { label: "Loop", icon: "loop" }]} />
<Display face="glass" span="4x1" label="Battery" value="86" unit="%" status={[{ label: "Charge", tone: "ok", on: true }, { label: "Sleep" }]} /></> },
    { title: "Flush and lens", text: "Use `flush` to drop the bezel, so the screen is cut straight into the case and fills its cells. Use `lens` to cover the whole part in one pane of black glass instead: the screen shows through a window in the pane's black mask, and [`--sk-bezel`](tokens) sets how wide the mask is.", node: <><Case cols={8.25} rows={2} bed="none" material="night" aria-label="Flush and lens displays">
  <Display at="1,1" span="4x2" flush label="Track 1" value="00:42" />
  <Display at="5.25,1" span="3x2" face="glass" scene="levels" lens />
</Case></> },
  ],
  lead: <>
    <H2 id="scenes">Scenes</H2>
    <P>Use <code>scene</code> to show one of our views of an instrument at work, in place of a readout. It sets the mood of a mock-up or a kit. Six scenes are practical and six are playful.</P>
    <P>A scene moves slowly on its own, and holds still for reduced motion. It takes no content, so for your own values use <code>label</code>, <code>value</code>, <code>unit</code> and <code>status</code>.</P>
    <P>Each scene lays itself out for the screen's shape. A short screen shows one essential thing, and a panel shows the whole view. Each face draws the twelve scenes in its own way. Choose a face to see them.</P>
    <Props head={["Scene", "Kind", "", "Shows"]} rows={DISPLAY_SCENES.map((sc, i) => [sc, i < 6 ? "practical" : "playful", "", DISPLAY_SCENE_INFO[sc].shows])} />
    <SceneGallery />

    <H2 id="faces">Faces</H2>
    <P>Use <code>face</code> for the screen's technology. The five faces are <code>mono</code> (the default), <code>vfd</code>, <code>lcd</code>, <code>vector</code> and <code>glass</code>. A face sets the glass, the type, the tints and how status is drawn. This demo shows the five in that order.</P>
    <Preview minH={220} code={FACE_CODE}>{FACES_NODE}</Preview>
    <Props head={["Face", "Tints", "Status", "What it is"]} rows={[
      ["mono", "white, amber", "lights", "A dot-matrix screen with its unlit dots showing, set in Doto. Takes graphics as children."],
      ["vfd", "amber, red, cyan", "printed words", "Segment digits that light over their unlit segments, as on a vacuum fluorescent or LED readout. Labels print on the glass. Takes fields."],
      ["lcd", "white, amber", "icons", "A segment LCD, with a counter in segment digits and a sheet of icons round it. Each icon is lit or unlit."],
      ["vector", "white", "dots", "A colour OLED drawn in hairlines, with big thin numerals on black and a few accent colours."],
      ["glass", "blue, red, violet, green", "pills", "A TFT LCD. Black widget cards sit over a soft shape larger than the screen, which moves slowly in the tint's colours."],
    ]} />
    <P>Segment digits, on a vfd or an lcd, show <code>0</code> to <code>9</code>, <code>- . :</code>, the capitals <code>A C E F H I J L P S U</code> and the small letters <code>b c d h n o r t u y</code>. Anything else is left blank, with a warning in the console.</P>

  </>,
  more: <>

  </>,
  part: "Display",
  behaviour: "It has no moving part and makes no sound.",
  a11y: [
    "Read as a group named for what the screen shows: its label, value and unit, or each field.",
    "On mono these are text, and a scene is an image named for what it shows.",
    "The other faces draw them. The group's name gives the same words, with the label of each lit indicator.",
    "It never takes focus.",
  ],
  related: ["meter", "lamp", "slide-rule", "keyboard"],
})
