import SOURCE from "@/components/synthkit/kits/rubber-synth.tsx?raw"
import { PageHead, H2, P, Preview, TakeIt } from "@docs/page"
import { RubberSynth, RADIUS } from "@/components/synthkit/kits/rubber-synth"
import { RUBBER_SYNTH_CODE } from "@docs/kits/code"
import { href } from "@docs/nav"
import { BuiltFrom, Related } from "@docs/related"

export function RubberSynthPage() {
  return (
    <>
      <PageHead title="IN-5 Rubber synth" lede="The IN-5 Rubber synth is a pocket lead synth with a drum beat to play over. One key plays a whole chord, one note after another." />
      <Preview base="studio" minH={380} scenes="paper" own={{ finish: "matte", color: "signal" }} tokens={{ radius: RADIUS }} code={RUBBER_SYNTH_CODE}>{({ scene, sun, material, finish, color, tokens }) => <RubberSynth scene={scene} sun={sun} material={material} finish={finish} color={color} radius={tokens?.radius} />}</Preview>
      <H2 id="try-it">Try it</H2>
      <P>Press Beat to start the drums, then press any key. Chord is on, so the key plays a minor chord one note at a time, four notes to a beat. This is the arpeggiator, Arp. The notes keep going after you let go, because Hold is on. Press another key to move the chord there. Walk a few keys in turn and you play a chord progression. Press several keys together to put all their chords in the pattern. Tempo sets the speed of the drums and the arpeggiator, from 70 to 150 BPM.</P>
      <P>The light bar in each key shows the note that sounds. On your own keyboard, <kbd>A</kbd> to <kbd>;</kbd> play the keys from C3 to E4. Turn Octave to move the keys down or up an octave, from 2 to 5, and the held notes move with them. The first C on the keys shows the octave. Power, at the top right, turns it off and on.</P>
      <P>Turn Chord off and a key plays only its own note. Turn Arp off and the keys sound as you press them. Turn Hold off and a note stops when its key comes up.</P>
      <P>Cutoff, the big knob, opens and closes the tone. Res sharpens it at the cutoff. Env opens the tone further as each note starts. It closes again within about a tenth of a second, so each note plucks. Turn up Glide to slide each note into the next. Tri, Sqr and Saw pick the wave, from soft to bright. Push the Stick left or right to bend the pitch by up to two semitones. Push it up or down for vibrato, a wobble in pitch. It springs back to the centre when you let go.</P>
      <H2 id="how-its-built">How it's built</H2>
      <P>One case, 17.5 cells by 4.25, in matte Signal, sits on a paper <a href={href("glossary", "stage")}>stage</a>, the surface under it. The <code>&lt;SynthKit&gt;</code> round the case gives the parts the same material, so the keybed is Signal rubber too. Its keys have the rubber profile, sharps and naturals the same size, each with a light bar. There is no screen, because the bars show what plays.</P>
      <P>Its corners are 12px, set with <code>--sk-radius</code> on the <code>&lt;SynthKit&gt;</code>. That is half as round again as the 8px default, as moulded rubber is. Each corner grows from it, so they stay <a href={href("tokens", "all")}>concentric</a>. The case frame is twice the radius, 24px.</P>
      <P>The keys sit in the <a href={href("glossary", "bed")}>bed</a>, the area set apart for keys. <code>mat</code> on the Case makes the bed a rubber plate, edged with a fine seam. The mat is Carbon, the bed's default, so the light keys stand out against it.</P>
      <P>Each end is two circles, one over the other. A round <a href={href("grille")}>Grille</a> sits over the <a href={href("stick")}>Stick</a> on the left, and one over Cutoff on the right. The two ends mirror each other, so neither side is heavier. Cutoff is a 2 × 2 knob with a Carbon cap, black like the small knobs and the keys.</P>
      <P>Every other control sits in one row along the top, one cell each. The row is 13 cells, as wide as the keybed, so its ends line up with the keys. Choices are rubber <a href={href("key")}>keys</a>, black with <code>color="carbon"</code> so they read apart from the keybed. Amounts are small fluted knobs, <a href={href("glossary", "flush")}>flush</a> on the case, grouped in the middle.</P>
      <P>The Wave keys are momentary keys, and the lit one is the wave in use. Chord, Hold, Arp and Beat are <a href={href("toggle")}>Toggles</a>, side by side because they set how the keys play. The keys sit in <a href={href("glossary", "pocket")}>pockets</a> three quarters of a cell tall. Each pocket's <code>at</code> ends in .125, an eighth of a cell, so its keys centre on the knobs' row.</P>
      <P>Octave is a Dial from 2 to 5 with <code>step={1}</code>, so it clicks from octave to octave and its pointer shows where you are. Power is a flush <a href={href("switch")}>Switch</a> at the end of the row. Its Cream cap is the one accent, so it is easy to find. Off, every part is <code>disabled</code>, so its print and lights go quiet.</P>
      <P>The drums and the arpeggiator share one step clock, <code>useSteps</code> from lib/sounds. It gives each step its start time on the audio clock, so the two stay in time.</P>
      <TakeIt name="in-5" source={SOURCE} changes={[
        ["Make it dark", <>Set <code>material="night"</code> on the <code>&lt;SynthKit&gt;</code> and the Case. The case and keybed turn graphite on the Carbon mat.</>],
        ["Make it one moulding", <>Set <code>bedColor="signal"</code> on the Case. The mat turns Signal, a little darker than the case, so keys, mat and case read as one moulding.</>],
        ["Make the bars pips", <>Set <code>indicator="pip"</code> on the Keybed. A small light on each key shows the note that sounds, in place of the bar.</>],
      ]} />
      <H2 id="built-from">Built from</H2>
      <BuiltFrom source={SOURCE} />
      <H2 id="related">Related</H2>
      <Related ids={["in-4", "in-2", "basics"]} />
    </>
  )
}
