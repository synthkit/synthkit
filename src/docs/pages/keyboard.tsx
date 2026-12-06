import * as React from "react"
import SOURCE from "@/components/synthkit/blocks/keyboard-k2.tsx?raw"
import { PageHead, H2, P, Preview, BarChoice, TakeIt } from "@docs/page"
import { Keyboard2 } from "@/components/synthkit/blocks/keyboard-k2"
import { href } from "@docs/nav"
import { BuiltFrom, Related } from "@docs/related"

type Profile = "round" | "sculpt" | "dish"
type LegendAt = "default" | "center" | "top" | "corner"

export function KeyboardPage() {
  const [profile, setProfile] = React.useState<Profile>("sculpt")
  const [legendAt, setLegendAt] = React.useState<LegendAt>("default")
  return (
    <>
      <PageHead title="Keyboard" lede="The Keyboard is a 75% typing keyboard, the size with no number pad. It holds 80 keys and a volume knob, and a screen below shows what you type." />
      <Preview base="studio" minH={520} controls={<>
        <BarChoice label="Key profile" options={["round", "sculpt", "dish"] as const} value={profile} onChange={setProfile} />
        <BarChoice label="Legend place" options={["default", ["center", "Centre"], "top", "corner"] as const} value={legendAt} onChange={setLegendAt} />
      </>} code={`<Case cols={16.25} rows={6.25}>
  <Pocket at="1,1" span="1x1">  {/* esc */}
    <Key legend="esc" profile="sculpt" material="field" />
  </Pocket>
  <Pocket at="2.25,1" span="4x1">  {/* the F-row groups */}
    <Key legend="f1" profile="sculpt" material="field" />
    …
  </Pocket>
  <Pocket at="1,2.25" span="15x4">  {/* main block: rows drop ¼u below the F row */}
    <Key at="2,1" legend={["!", "1"]} profile="sculpt" material="office" shortcut="1" />
    …
    <Key at="1,2" span="1.5x1" legend="tab" profile="sculpt" material="field" />
    <Toggle at="1,3" span="1.75x1" legend="caps" profile="sculpt" material="field" tone="mode" />
    <Key at="13.75,3" span="2.25x1" legend="return" profile="sculpt" material="office" color="brick" />
  </Pocket>
  <Pocket at="1,2.25" span="12.5x5">  {/* the bottom row; ↑ sits beside right shift in the main block */}
    <Key at="4.75,5" span="6.25x1" legend="" profile="sculpt" material="office" shortcut="Space" />
  </Pocket>
  <Pocket at="16.25,2.25" span="1x3">…</Pocket>  {/* nav column */}
  <Pocket at="14,6.25" span="3x1">…</Pocket>  {/* ← ↓ → */}
  <Dial at="16.25,1" flush color="brick" cap="brick" aria-label="Volume" />  {/* the knob, flush on the case */}
</Case>`}><Keyboard2 profile={profile} legendAt={legendAt === "default" ? undefined : legendAt} /></Preview>
      <H2 id="try-it">Try it</H2>
      <P>Type on your own keyboard. The matching keys press here, and the screen shows the text. Back deletes a letter, and Esc or Del clears the screen. Click Caps and it <a href={href("glossary", "latching")}>latches</a>, staying down until you click it again. The letters then type in capitals. Turn the knob to set the volume from 0 to 100. The screen shows the new value. Pick a Key profile in the bar to change the shape of the caps. Pick a Legend place to move the <a href={href("glossary", "legend")}>legends</a>, the letters printed on the caps.</P>
      <H2 id="how-its-built">How it's built</H2>
      <P>Key widths are in <a href={href("glossary", "cell")}>cells</a>, the unit of the grid, written u. A 1.25u key spans 1.25 cells, and the space bar spans 6.25. Each row adds up to 15 cells. A navigation column one cell wide sits beside the rows. The keys sit in <a href={href("glossary", "pocket")}>pockets</a>, islands of the <a href={href("glossary", "bed")}>bed</a>, the dark recess cut into the case. Each group of keys has its own pocket. A strip of case a quarter cell deep runs under the function row. The letter, number and space keys are Office. The function row and the modifiers are Field. Return and the knob are Brick, the one <a href={href("glossary", "landmark-colour")}>landmark colour</a>, which helps you find your way. The knob is a <a href={href("glossary", "flush")}>flush</a> Dial, set straight on the case. To put the Keyboard on a bigger case, leave it a space 16.25 cells wide and 6.25 deep.</P>
      <TakeIt name="keyboard" source={SOURCE} changes={[
        ["Change the caps", <>Pass <code>profile="dish"</code> to <code>Keyboard2</code> in place of sculpt. Each cap gets a hollow for the fingertip.</>],
        ["Move the landmark colour", <>Set <code>MARK</code> to <code>"cobalt"</code>. Return and the knob both turn Cobalt.</>],
        ["Change the letter keys", <>Set <code>ALPHA</code> to <code>"studio"</code>. The letter, number and space keys turn chalk white.</>],
      ]} />
      <H2 id="built-from">Built from</H2>
      <BuiltFrom source={SOURCE} />
      <H2 id="related">Related</H2>
      <Related ids={["keypad", "pad-bank"]} />
    </>
  )
}
