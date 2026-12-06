import SOURCE from "@/components/synthkit/kits/groovebox.tsx?raw"
import { PageHead, H2, P, Preview, TakeIt } from "@docs/page"
import { Groovebox } from "@/components/synthkit/kits/groovebox"
import { GROOVEBOX_CODE } from "@docs/kits/code"
import { href } from "@docs/nav"
import { BuiltFrom, Related } from "@docs/related"

export function GrooveboxPage() {
  return (
    <>
      <PageHead title="IN-2 Groovebox" lede="The IN-2 Groovebox is a drum machine. Four drums each have a row of 16 steps, and a pad to play the drum by hand." />
      <Preview base="studio" minH={460} scenes="concrete" own={{ material: "night" }} code={GROOVEBOX_CODE}>{({ scene, sun, material, finish, color }) => <Groovebox scene={scene} sun={sun} material={material} finish={finish} color={color} />}</Preview>
      <H2 id="try-it">Try it</H2>
      <P>Press Play, or <kbd>Space</kbd>, to run the pattern. The amber lamp over the steps shows the step that is playing. Press a step to turn it on or off, and its light shows it is on. Each row is one drum: kick, snare, hat and clap. Hit a pad to play its drum by hand. On your own keyboard, <kbd>Z</kbd> to <kbd>V</kbd> hit the four pads.</P>
      <P>Turn Tempo to set the speed, from 60 to 180 BPM. Tune sets the pitch of the whole kit and Decay how long each drum rings. Swing holds back every second step, so the beat shuffles. Master sets the volume. After each change, the screen shows the new value for 1.2 seconds.</P>
      <H2 id="how-its-built">How it's built</H2>
      <P>One Night case, 17.25 cells by 5.75, sits on a concrete <a href={href("glossary", "stage")}>stage</a>, the surface under it. The <code>&lt;SynthKit&gt;</code> round the case makes every part Night too. Only the keys and pads sit in <a href={href("glossary", "pocket")}>pockets</a>, islands of the dark <a href={href("glossary", "bed")}>bed</a>. The screen is a VFD, a glowing display that shows digits and a few letters, cut into the case. The knobs and the speaker are <a href={href("glossary", "flush")}>flush</a>, set straight on the case. A quarter cell of case separates the top row from the grid. The beat rulers and the playhead lamps sit straight on the steps, so they read as part of the grid they label. The top row lines up with the grid: Play sits over the pads, the screen over the first beat, and Tempo, Tune, Decay and Swing over the four steps of the second, each label centred under its knob. Master is a large skirted knob over the last step, so it reads apart from the four and splits the speaker from the edge. The steps are rubber <a href={href("key")}>Toggles</a> with a window light, and every other beat is Carbon, so the bar reads in fours. Tempo's Signal cap is the one <a href={href("glossary", "landmark-colour")}>landmark colour</a>.</P>
      <TakeIt name="in-2" source={SOURCE} changes={[
        ["Make it light", <>Set <code>material="studio"</code> on the <code>&lt;SynthKit&gt;</code> and the Case. The case and the knobs turn pale, and the Carbon beats stand out as dark bands.</>],
        ["Move the accent", <>Set <code>cap="ochre"</code> on Tempo in place of Signal. Tempo's cap turns Ochre.</>],
        ["Change the screen", <>Set <code>face="lcd"</code> on the Display. The tempo shows on a segment LCD in place of the VFD.</>],
      ]} />
      <H2 id="built-from">Built from</H2>
      <BuiltFrom source={SOURCE} />
      <H2 id="related">Related</H2>
      <Related ids={["in-4", "step-grid", "basics"]} />
    </>
  )
}
