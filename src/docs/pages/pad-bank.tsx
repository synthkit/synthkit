import SOURCE from "@/components/synthkit/blocks/pad-bank.tsx?raw"
import { PageHead, H2, P, Preview, TakeIt, jsxOf } from "@docs/page"
import { PadBank } from "@/components/synthkit/blocks/pad-bank"
import { href } from "@docs/nav"
import { BuiltFrom, Related } from "@docs/related"

export function PadBankPage() {
  return (
    <>
      <PageHead title="Pad bank" lede="The Pad bank is 15 dish keys on a dark Night case, 4 cells square. Use it to play, stop and record, to play four sounds, and to cue or mute a track." />
      <Preview base="studio" minH={360} code={jsxOf(SOURCE)}><PadBank /></Preview>
      <H2 id="try-it">Try it</H2>
      <P>Press Play to run a bar of drums. It <a href={href("glossary", "latching")}>latches</a>, staying on until you press it again or press Stop, and its light comes on. Press a sound key in the second row. The drum plays a kick, the keys hold a chord, the wave plays a clap and the microphone holds a voice. Each is <a href={href("glossary", "momentary")}>momentary</a>, on only while you hold it. Press Mute to silence them all.</P>
      <P>Record, Loop and Cue latch too, and do nothing else here. Each lights in its own <a href={href("glossary", "tone")}>tone</a>, the colour an indicator lights in.</P>
      <H2 id="how-its-built">How it's built</H2>
      <P>One Night case holds one <a href={href("glossary", "bed")}>bed</a>, the dark recess the keys sit in. The top row is play, stop, record and loop. The second row is four sounds. The third row is tempo, undo, copy and cut. The bottom row is shift, cue and mute. Each key has the dish profile, a cap with a hollow for the fingertip, in Carbon. Each <a href={href("glossary", "legend")}>legend</a>, the mark printed on a cap, is a glyph, except on shift. An <code>aria-label</code> names each glyph key. Record is Brick, the one <a href={href("glossary", "landmark-colour")}>landmark colour</a>. The keys that latch are Toggles, and the rest are Keys. To put the Pad bank on a bigger case, place its keys in a <a href={href("glossary", "pocket")}>pocket</a> 4 cells square.</P>
      <TakeIt name="pad-bank" source={SOURCE} changes={[
        ["Make it light", <>Take <code>material="night"</code> off the Case and <code>color="carbon"</code> off the keys. The bank turns pale, and Record stays Brick.</>],
        ["Swap a glyph", <>Change the <code>name</code> on a key's Glyph to another from <a href={href("glyphs")}>Glyphs</a>, such as <code>name="tape"</code>. The key shows that glyph.</>],
        ["Change a tone", <>Set <code>tone="mode"</code> on Loop in place of <code>"attention"</code>. Loop then lights in the mode tone.</>],
      ]} />
      <H2 id="built-from">Built from</H2>
      <BuiltFrom source={SOURCE} />
      <H2 id="related">Related</H2>
      <Related ids={["keyboard", "keypad"]} />
    </>
  )
}
