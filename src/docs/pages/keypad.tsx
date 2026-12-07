import SOURCE from "@/components/synthkit/blocks/keypad.tsx?raw"
import { PageHead, H2, P, Preview, TakeIt, jsxOf } from "@docs/page"
import { Keypad } from "@/components/synthkit/blocks/keypad"
import { href } from "@docs/nav"
import { BuiltFrom, Related } from "@docs/related"

export function KeypadPage() {
  return (
    <>
      <PageHead title="Keypad" lede="The Keypad is a numeric keypad of 17 keys on a case 4 cells by 5. Use it to type numbers into an instrument, such as a tempo." />
      <Preview base="studio" minH={420} code={jsxOf(SOURCE)}><Keypad /></Preview>
      <H2 id="try-it">Try it</H2>
      <P>Press a key. It goes down with a click and springs back when you let go. A Key is <a href={href("glossary", "momentary")}>momentary</a>, on only while you hold it. Expand the demo to pick a finish and a colour for the keys. The case keeps its own.</P>
      <H2 id="how-its-built">How it's built</H2>
      <P>One case holds one <a href={href("glossary", "bed")}>bed</a>, the dark recess the keys sit in. Each <a href={href("glossary", "cell")}>cell</a>, the unit of the grid, holds a Key. A cell is 72px by default. Plus and enter span 1x2, zero spans 2x1, and the rest take one cell. Each key has the sculpt profile, a cap shaped like a computer key. Enter is Brick, the one <a href={href("glossary", "landmark-colour")}>landmark colour</a>, which helps you find your way. To put the Keypad on a bigger case, place its keys in a <a href={href("glossary", "pocket")}>pocket</a> 4 cells by 5.</P>
      <TakeIt name="keypad" source={SOURCE} changes={[
        ["Change the caps", <>Give each Key <code>profile="dish"</code>. Each cap gets a hollow for the fingertip. Leave <code>profile</code> off for round caps.</>],
        ["Move the landmark colour", <>Move <code>color="brick"</code> from enter to plus. Plus turns Brick, and enter matches the other keys.</>],
        ["Make it small", <>Set <code>density="compact"</code> on the Case. Its cells shrink from 72px to 56px.</>],
      ]} />
      <H2 id="built-from">Built from</H2>
      <BuiltFrom source={SOURCE} />
      <H2 id="related">Related</H2>
      <Related ids={["keyboard", "pad-bank"]} />
    </>
  )
}
