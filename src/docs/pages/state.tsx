import * as React from "react"
import { Pip, type Tone, type Color } from "@/lib/synthkit"
import { Key, Toggle } from "@/components/synthkit/key"
import { Display } from "@/components/synthkit/display"
import { Meter } from "@/components/synthkit/meter"
import { PageHead, H2, P, Preview, Props, Demo } from "@docs/page"
import { Case } from "@/components/synthkit/case"
import { href } from "@docs/nav"

const TONES: [Tone, string, string][] = [
  ["active", "#ff5a1f", "Something selected or engaged. The default, except on a Key and a Button, which light only when given a tone."],
  ["ok", "#1fba62", "Running, connected or saved."],
  ["attention", "#ffc61a", "Something that needs a look soon."],
  ["alert", "#e5202b", "Recording, an error or danger."],
  ["mode", "#2f6bff", "Showing which mode or track is chosen."],
  ["plain", "#f3f2ee", "Lit, with nothing more to say, such as a key that is down. White, for any body but a pale one, where it hardly shows."],
]
/* Each landmark colour beside the tone nearest to it in hue. */
const LANDMARKS: [Color, Tone][] = [["ochre", "attention"], ["brick", "alert"], ["fern", "ok"], ["cobalt", "mode"]]

/* State and tone: colour means state in one place only, an indicator, and its tone says which state. */
export function State() {
  return (
    <>
      <PageHead title="State and tone" lede="An indicator is the small light on a part that shows its state. It lights when the part is on. Its tone, the colour it lights in, says what kind of on." />
      <Demo minH={220}>
        <Toggle legend="rec" tone="alert" defaultPressed />
        <Toggle legend="play" tone="ok" defaultPressed />
        <Toggle legend="loop" tone="attention" />
      </Demo>
      <P>Rec and play are on, so their indicators are lit. Loop is off. Its indicator is a dark socket, so you can still see where it is.</P>

      <H2 id="tones">The six tones</H2>
      <P>Set <code>tone</code> on a part that lights, or on each option of a Selector. Pick it for what the state means, not for how it looks.</P>
      <div className="my-4 flex flex-wrap gap-x-6 gap-y-2">
        {TONES.map(([t]) => (
          <span key={t} className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider"><span className="sk" style={{ padding: 0 }}><Pip tone={t} on style={{ display: "block" }} /></span>{t}</span>
        ))}
      </div>
      <Props head={["Tone", "Token", "Value", "Use it for"]} rows={TONES.map(([t, hex, what]) => [t, `--sk-${t}`, hex, what])} />

      <H2 id="where">Where indicators appear</H2>
      <P>Keys and Toggles carry one above the <a href={href("glossary", "legend")}>legend</a>, the text printed on the cap. A Button can carry one before its label. A Pad lights its rubber, and a Keybed and a Ribbon light while you play them. A Display shows named indicators on its screen. A Selector lights its chosen position when that option has a tone, and a Meter is a row of lit pixels.</P>
      <Demo minH={200}>
        <Case cols={4} rows={2} aria-label="Indicators">
          <Display span="4x1" label="Track 1" value="00:42" status={[{ label: "Rec", tone: "alert", on: true }, { label: "Loop", tone: "attention" }]} />
          <Meter span="4x1" label="Export" value={62} tone="ok" />
        </Case>
      </Demo>

      <H2 id="body">Body colour</H2>
      <P>A coloured body helps you find a part, the way a keyboard's Return key is often coloured. It doesn't mean the part is on. Only an indicator uses colour for state. Below, each <a href={href("glossary", "landmark-colour")}>landmark colour</a> sits beside the tone nearest to it in hue. The key has a solid coloured body, and the indicator is bright and lit. <a href={href("materials", "colours")}>Materials, colour and light</a> lists the landmark colours.</P>
      <Preview minH={180} code={LANDMARKS.map(([c, t]) => `<Key color="${c}" legend="${c}" />\n<Toggle tone="${t}" defaultPressed legend="${t}" />`).join("\n")}>
        <div className="flex flex-wrap justify-center gap-x-8 gap-y-4">
          {LANDMARKS.map(([c, t]) => (
            <div key={c} className="flex">
              <Key color={c} legend={c} />
              <Toggle tone={t} defaultPressed legend={t} />
            </div>
          ))}
        </div>
      </Preview>
    </>
  )
}
