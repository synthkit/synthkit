import * as React from "react"
import { PageHead, H2, P, Preview } from "@docs/page"
import { href } from "@docs/nav"
import { Tool } from "@docs/audio/tool"
import SOURCE from "@docs/audio/tone-synth.tsx?raw"

/* Engines: software that makes the sound in the same page as the parts.
   Tone.js leads, with a working demo; the demo's code is its own file, read in with ?raw, and
   loads only on this page, so Tone.js stays out of the rest of the site. Links checked 29 Nov. */
const ToneSynth = React.lazy(() => import("@docs/audio/tone-synth").then((m) => ({ default: m.ToneSynth })))

const list = "my-3 max-w-[66ch] list-disc space-y-1.5 pl-5 text-[17px] leading-relaxed text-[var(--body)] marker:text-[var(--ink2)]"

export function Engines() {
  return (
    <>
      <PageHead title="Engines" lede="An engine is the software that makes the sound. These engines run in the browser, in the same page as your parts. Start with Tone.js." />
      <Preview minH={240} code={SOURCE} file="tone-synth.tsx">
        <React.Suspense fallback={null}><ToneSynth /></React.Suspense>
      </Preview>

      <H2 id="how-it-connects">How a part drives an engine</H2>
      <P>The instrument above plays Tone.js. A Keybed's <code>onNoteChange</code> starts a note when a key goes down and stops it when the key comes up. A Dial's <code>onValueChange</code> sets one of the engine's settings, here the cutoff of its low-pass filter. To play it, press its keys or type A to K. <a href={href("basics")}>Audio basics</a> does the same with SynthKit's own sounds.</P>
      <P>Tone.js shares SynthKit's audio context, the page's one sound output. <code>Tone.setContext(audioContext())</code> connects them, so the parts' clicks and the synth start together.</P>

      <H2 id="start-here">Start here</H2>
      <Tool id="tone-js" name="Tone.js" by="Yotam Mann and contributors" licence="MIT"
        link={["https://tonejs.github.io/", "tonejs.github.io"]}>
        Tone.js is a JavaScript library of synths, samplers and effects. Its transport, a clock for the whole page, keeps notes in time. Install it with <code>npm install tone</code>.
      </Tool>

      <H2 id="build-it-elsewhere">Build the sound in another tool</H2>
      <P>These tools build a sound outside the page and export it. You load the export into your page, then drive it from your parts in the same way.</P>
      <Tool id="faust" name="Faust" by="GRAME, a music research centre in Lyon" licence="LGPL"
        link={["https://faustdoc.grame.fr/manual/deploying/", "Deploying Faust to the web"]}>
        Faust is a language for writing audio DSP, the maths that makes and shapes sound. It compiles to a Web Audio node, a building block of the browser's sound. The node can play several notes at once and take MIDI.
      </Tool>
      <Tool id="rnbo" name="RNBO" by="Cycling '74" licence="Paid, with a Max and RNBO licence"
        link={["https://rnbo.cycling74.com/learn/the-web-export-target", "RNBO's web export"]}>
        RNBO turns a patch from Max, Cycling '74's visual tool for wiring up sound, into a Web Audio node. The node runs in WebAssembly, compiled code that runs fast in the browser. You build the sound in Max, then load the export into your page.
      </Tool>

      <H2 id="also">Also</H2>
      <P>Three smaller tools load into the page the same way:</P>
      <ul className={list}>
        <li><a href="https://www.elementary.audio/docs">Elementary Audio</a> (MIT) describes sound as a tree of functions, as React describes a page.</li>
        <li><a href="https://cmajor.dev/">Cmajor</a> (GPL-3.0, or a paid licence) is a language for audio DSP that exports to the web.</li>
        <li><a href="https://github.com/sebpiq/WebPd">WebPd</a> (LGPL-3.0) runs a Pure Data patch, a sound program built from connected boxes, in the page.</li>
      </ul>
    </>
  )
}
