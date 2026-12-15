import SOURCE from "@/components/synthkit/blocks/step-grid.tsx?raw"
import { PageHead, H2, P, Preview, TakeIt, jsxOf } from "@docs/page"
import { StepGrid } from "@/components/synthkit/blocks/step-grid"
import { href } from "@docs/nav"
import { BuiltFrom, Related } from "@docs/related"

export function StepGridPage() {
  return (
    <>
      <PageHead title="Step grid" lede="The Step grid is a step sequencer for four drums. Each drum has a row of 16 rubber keys, one for each sixteenth of a bar." />
      <Preview base="studio" minH={360} code={jsxOf(SOURCE)}><StepGrid /></Preview>
      <H2 id="try-it">Try it</H2>
      <P>Press Play to run the bar. The lamp over the step that is playing lights amber as it passes. Each step key <a href={href("glossary", "latching")}>latches</a>. Press it once and the window along its top lights, so its drum plays on that step. Press it again to clear it.</P>
      <P>The rows are kick, snare, hat and clap.</P>
      <H2 id="how-its-built">How it's built</H2>
      <P>One case holds Play at the top left, a row of 16 <a href={href("lamp")}>Lamps</a> for the playhead, and one <a href={href("glossary", "pocket")}>pocket</a> of 64 rubber Toggles, 16 to a row. Play is a hard Toggle, so it stands apart from the rubber steps. The Lamps light in the attention tone.</P>
      <P>Each step is a Toggle with <code>indicator="window"</code>, a strip of light along the top of the key. The pattern then reads as a row of lit dashes. The playhead is the Lamp over its column, so a key's light means only one thing, that its step is on.</P>
      <P>The beats read two ways. Each is printed over its four columns as a line with end ticks. Every other beat's keys are Steel, so the bar reads in fours. The drum names are Print at the left of each row.</P>
      <TakeIt name="step-grid" source={SOURCE} changes={[
        ["Play eight steps", <>Keep the first eight columns: <code>STEPS</code> of length 8, a pocket <code>8x4</code>, and two beats. Each key is then an eighth note.</>],
        ["Add a drum", <>Add <code>{`{ value: "tom", label: "LT", name: "Tom" }`}</code> to <code>TRACKS</code> and its steps to <code>START</code>, then make the pocket <code>16x5</code> and the case one row taller.</>],
        ["Use a corner light", <>Take <code>indicator="window"</code> off the step keys, and each shows its state on a small light in its corner.</>],
      ]} />
      <H2 id="built-from">Built from</H2>
      <BuiltFrom source={SOURCE} />
      <H2 id="related">Related</H2>
      <Related ids={["pad-bank", "keypad"]} />
    </>
  )
}
