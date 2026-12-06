import * as React from "react"
import SOURCE from "@/components/synthkit/kits/recorder.tsx?raw"
import GROOVE from "@/components/synthkit/kits/groove.ts?raw"
import { PageHead, H2, P, Preview, BarToggle, TakeIt } from "@docs/page"
import { Recorder } from "@/components/synthkit/kits/recorder"
import { RECORDER_CODE } from "@docs/kits/code"
import { href } from "@docs/nav"
import { BuiltFrom, Related } from "@docs/related"

export function RecorderPage() {
  const [grid, setGrid] = React.useState(false)
  return (
    <>
      <PageHead title="IN-1 Recorder" lede="The IN-1 Recorder is a four-track recorder with a loop on its tracks. Press Play, then mix the tracks with its faders." />
      <Preview base="studio" minH={480} scenes="walnut" own={{ finish: "brushed", color: "fog" }} controls={<BarToggle label="Grid" on={grid} onChange={setGrid} />} code={RECORDER_CODE}>{({ scene, sun, material, finish, color }) => <Recorder scene={scene} sun={sun} material={material} finish={finish} color={color} grid={grid} />}</Preview>
      <H2 id="try-it">Try it</H2>
      <P>Press <kbd>Space</kbd> to play. A four-bar loop runs on four tracks: drums, bass, chords and lead. Slide a track fader, T1 to T4, to set that track's level. Press a track key, 1 to 4, to turn its track off or on. Turn Tempo to set the speed, from 60 to 200 BPM. Turn Vol to set the level of the whole mix. Mon switches the speaker off and on.</P>
      <P>Loop is on at first. Turn it off and the four bars play once, then stop. After each change, the screen shows the new value for 1.2 seconds. Press <kbd>R</kbd> to light Record. It turns the counter red and records nothing. Press Stop to set the time back to zero. Turn on Grid in the panel to see the cells.</P>
      <H2 id="how-its-built">How it's built</H2>
      <P>One case, 8.25 cells by 4.5, sits on a walnut <a href={href("glossary", "stage")}>stage</a>, the surface under it. The case is brushed Fog, a pale grey. Only the keys sit in the dark <a href={href("glossary", "bed")}>bed</a>, in two <a href={href("glossary", "pocket")}>pockets</a> cut to fit them. The screen is cut into the case. It is a segment LCD, a screen of fixed segments that light or stay dark. The faders, the knobs and the switch are <a href={href("glossary", "flush")}>flush</a>, set straight on the case. A quarter cell of case separates three groups. The screen and the name run along the top. The four track faders sit over their track keys. Tempo, Mon, Vol and the speaker sit over the transport keys. Tempo's Ochre cap is the one <a href={href("glossary", "landmark-colour")}>landmark colour</a>.</P>
      <P>The loop is <code>groove.ts</code>, a list of notes played through the synth voice and drums from <a href={href("basics")}>Audio basics</a>. It gives each note its start time a little ahead, so the beat keeps time.</P>
      <TakeIt name="in-1" source={SOURCE} also={{ file: "groove.ts", source: GROOVE }} changes={[
        ["Change the Tempo knob", <>Set <code>knob="fluted"</code> on the Tempo Dial. The knob takes the fluted style, with a dot for its pointer.</>],
        ["Change the case", <>Set <code>material="night"</code> on the Case. The case turns dark. The <code>&lt;SynthKit&gt;</code> round it keeps the parts Studio.</>],
        ["Show the levels", <>Set <code>scene="levels"</code> on the Display. The screen shows level meters in place of the time.</>],
      ]} />
      <H2 id="built-from">Built from</H2>
      <BuiltFrom source={SOURCE} />
      <H2 id="related">Related</H2>
      <Related ids={["in-4", "in-2", "basics"]} />
    </>
  )
}
