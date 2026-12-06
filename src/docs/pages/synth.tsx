import SOURCE from "@/components/synthkit/kits/synth.tsx?raw"
import { PageHead, H2, P, Preview, TakeIt } from "@docs/page"
import { Synth } from "@/components/synthkit/kits/synth"
import { SYNTH_CODE } from "@docs/kits/code"
import { href } from "@docs/nav"
import { BuiltFrom, Related } from "@docs/related"

export function SynthPage() {
  return (
    <>
      <PageHead title="IN-4 Synth" lede="The IN-4 Synth is a small synth you can play on the page. It has a speaker, a screen, three knobs, a glide fader and 13 keys." />
      <Preview base="studio" minH={520} scenes="paper" own={{ material: "studio" }} code={SYNTH_CODE}>{({ scene, sun, material, finish, color }) => <Synth scene={scene} sun={sun} material={material} finish={finish} color={color} />}</Preview>
      <H2 id="try-it">Try it</H2>
      <P>Press key 1 to play a phrase, and key 2 to stop it. Turn Cutoff as it runs to open or close the filter, from dark to bright. The key that sounds lights. Press key 3 to record, then play notes, and each one takes the place of the step it lands on. Key 4 turns the loop off, so the phrase plays once.</P>
      <P>Press a key to play a note. On your own keyboard, A to K play the lower row and W to U the upper row. The screen shows the note you hold. Turn Res, for resonance, to add a peak at the cutoff that sharpens the sound. Turn Level to set the volume. Slide Glide to set how slowly one note slides to the next. After each change, the screen shows the new value for 1.2 seconds. Press − or + to move the keys down or up an octave. The keys reach from octave 1 to octave 5.</P>
      <H2 id="how-its-built">How it's built</H2>
      <P>One Studio case, 8 cells by 6.75, sits on a paper <a href={href("glossary", "stage")}>stage</a>, the surface under it. Only the keys sit in <a href={href("glossary", "pocket")}>pockets</a>, islands of the dark <a href={href("glossary", "bed")}>bed</a> cut to fit them. The keybed cuts its own pocket. The speaker and the screen are cut into the case. The knobs and the fader are <a href={href("glossary", "flush")}>flush</a>, set straight on the case. A quarter cell of case separates three groups. The top group is the speaker, the screen, the numbered keys and Cutoff. The middle group is Level, Res, Glide and the octave keys. The bottom group is the keybed. Cutoff's Ochre cap is the one <a href={href("glossary", "landmark-colour")}>landmark colour</a>. The keys are a <a href={href("keybed")}>Keybed</a> with the pill profile, tall rounded keys below a row of round sharps.</P>
      <TakeIt name="in-4" source={SOURCE} changes={[
        ["Swap the scene", <>Set <code>scene="walnut"</code> on the Stage. The IN-4 sits on walnut. Concrete, felt and any palette colour work too.</>],
        ["Move the accent", <>Set <code>cap="cobalt"</code> on Cutoff in place of Ochre. Cutoff's cap turns Cobalt.</>],
        ["Make it dark", <>Set <code>material="night"</code> on the Case. The case, knobs, fader and keys turn Night. The screen keeps its own material.</>],
      ]} />
      <H2 id="built-from">Built from</H2>
      <BuiltFrom source={SOURCE} />
      <H2 id="related">Related</H2>
      <Related ids={["in-5", "in-1", "basics"]} />
    </>
  )
}
