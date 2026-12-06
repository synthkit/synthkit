import * as React from "react"
import { PageHead, H2, P, Preview, Table } from "@docs/page"
import { href } from "@docs/nav"
import { Tool } from "@docs/audio/tool"
import { MidiController } from "@docs/audio/midi-controller"
import SOURCE from "@docs/audio/midi-controller.tsx?raw"

/* MIDI: a SynthKit page as a controller for the reader's own DAW or hardware. The
   demo's code is its own file, read in with ?raw, so the code shown is the code running. Links checked 29 Nov. */
export function Midi() {
  return (
    <>
      <PageHead title="MIDI" lede="MIDI is how music gear sends notes and settings to other gear. A SynthKit page can send it to your DAW or a synth, so the page plays in your own setup." />
      <Preview minH={340} code={SOURCE} file="midi-controller.tsx"><MidiController /></Preview>

      <H2 id="what-it-sends">What it sends</H2>
      <P><a href={href("glossary", "midi")}>MIDI</a> sends short messages of two or three bytes. Each message is on one of 16 channels, and the instrument above sends on channel 1. A <a href={href("glossary", "control-change")}>control change</a>, or CC, sets one numbered setting from 0 to 127.</P>
      <Table head={["Part", "Message", "Bytes"]} rows={[
        ["Key down", "Note on, at velocity 100", <code>0x90 note 100</code>],
        ["Key up", "Note off", <code>0x80 note 0</code>],
        ["Dial", "CC 74, often a synth's filter cutoff", <code>0xB0 74 value</code>],
      ]} />
      <P>The Dial runs from 0 to 127, the range of a CC, so its value goes straight into the message. The Keybed's <code>onNoteChange</code> sends a note on as a key goes down and a note off as it comes up, with the key's MIDI note number.</P>

      <H2 id="connecting">Connecting</H2>
      <P>Press Connect. The browser asks once whether this page may use your MIDI devices. Then pick an output from the list. A synth plugged in by USB shows under its own name.</P>
      <P>To play a <a href={href("glossary", "daw")}>DAW</a> on the same computer, make a virtual port, a MIDI cable in software. On a Mac, turn on the IAC Driver in Audio MIDI Setup. On Windows, install loopMIDI. Then pick the port as an input in your DAW. A device or port you add while the page is open joins the list.</P>

      <H2 id="browsers">Browsers</H2>
      <P>Chrome and Edge ask for MIDI access in a prompt. Firefox first asks you to install a small add-on that it makes for the site. Safari has no Web MIDI, so open the page in Chrome, Edge or Firefox. Web MIDI also needs a secure page, served over HTTPS or from localhost. <a href="https://caniuse.com/midi">Can I use</a> lists the versions that support it.</P>
      <P>The example uses the <a href="https://developer.mozilla.org/en-US/docs/Web/API/Web_MIDI_API">Web MIDI API</a> directly, with no library. <a href={href("basics")}>Audio basics</a> uses plain Web Audio the same way.</P>

      <H2 id="library">A library for MIDI</H2>
      <Tool id="webmidi-js" name="WEBMIDI.js" by="Jean-Philippe Côté" licence="Apache-2.0"
        link={["https://github.com/djipco/webmidi", "WEBMIDI.js on GitHub"]}>
        WEBMIDI.js wraps the Web MIDI API in named calls, such as playing a note by name. It also reads MIDI coming in, so a device's knobs can turn your parts.
      </Tool>
    </>
  )
}
