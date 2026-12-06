import * as React from "react"
import { PageHead, H2, P } from "@docs/page"
import { href } from "@docs/nav"
import { Tool } from "@docs/audio/tool"

/* Plugins and hardware: where a SynthKit face goes past the browser.
   Firmware that replaces what the maker ships says so and links the way back. Links checked
   29 Nov. */
const OP1R_BACK: [string, string] = ["https://github.com/pcppcp/op1r-src#flashing-back-and-downgrading", "flash Teenage Engineering's original R246 file, as op1r's recovery notes describe"]

export function PluginsAndHardware() {
  return (
    <>
      <PageHead title="Plugins and hardware" lede="A SynthKit face can be the interface of a desktop plugin, or play a hardware instrument over MIDI. These tools take a face past the browser." />

      <H2 id="how-it-fits">How SynthKit fits</H2>
      <P>A SynthKit face doesn't run on these devices. It reaches them in two ways. In a plugin, the face is the interface, drawn in a web view, a browser window inside the plugin. With hardware, the face sends <a href={href("midi")}>MIDI</a> to the device. A face is also a quick way to lay out and try a design before you build it in hardware.</P>

      <H2 id="desktop-plugins">Desktop plugins</H2>
      <Tool id="juce" name="JUCE 8" by="JUCE, part of PACE" licence="AGPL-3.0, or a paid licence"
        link={["https://forum.juce.com/t/juce8-webview-bi-directional-messaging/61296", "Messaging between JUCE 8 and a web view"]}>
        JUCE is a C++ framework for audio plugins and apps. From version 8, a web page can be a VST3 or AU plugin's interface. These are the plugin formats a DAW loads. Messages pass both ways. It is the most direct way to ship a SynthKit face as a real plugin.
      </Tool>

      <H2 id="open-hardware">Open hardware</H2>
      <Tool id="daisy" name="Daisy" by="Electrosmith" licence="MIT, for its libDaisy library"
        link={["https://github.com/daisyaudio/DaisyWiki/wiki/pd2dsy-Guide", "Pure Data on Daisy"]}>
        Daisy is a small audio board for building instruments and effects. You can patch it in Pure Data and flash the patch with plugdata, or write it in C++.
      </Tool>
      <Tool id="bela" name="Bela" by="Bela, from Queen Mary University of London" licence="LGPL-3.0"
        link={["https://learn.bela.io/using-bela/about-bela/what-is-bela/", "What is Bela"]}>
        Bela is an audio and sensor board with very low latency, the delay between a touch and its sound. You program it in C++, Pure Data, SuperCollider or Csound.
      </Tool>
      <Tool id="norns" name="norns" by="monome" licence="GPL-3.0"
        link={["https://monome.org/docs/norns/", "norns docs"]}>
        norns is a sound computer that runs scripts. You write the scripts in Lua, with sound engines in SuperCollider. Its community shares a large library of scripts.
      </Tool>
      <Tool id="organelle" name="Organelle" by="Critter & Guitari" licence="BSD-3-Clause, for its OS"
        link={["https://docs.critterandguitari.com/Organelle/organelle_programming/", "Programming the Organelle"]}>
        Organelle is an instrument that runs Pure Data patches. You write a patch on a computer or in the instrument's web editor, then play it on the instrument.
      </Tool>

      <H2 id="open-firmware">Open firmware for existing devices</H2>
      <P><a href={href("glossary", "firmware")}>Firmware</a> is the software built into a device. The tools below replace it or add to it.</P>
      <Tool id="mutable-instruments" replaces="This code replaces" name="Mutable Instruments eurorack code" by="Mutable Instruments" licence="MIT for the STM32 modules, GPL-3.0 for the AVR ones. Mutable Instruments is a registered trademark."
        back={["https://pichenette.readthedocs.io/en/latest/modules/plaits/firmware/", "load the last official file from the module's Firmware page, such as Plaits'"]}
        link={["https://pichenette.readthedocs.io/en/latest/modules/plaits/open_source/", "Plaits' open source page"]}>
        Mutable Instruments published the code for its eurorack modules, the small units of a modular synth. You can change the code and flash your own build to a module. The modules take voltage, not MIDI. So a MIDI-to-CV module, which turns MIDI into voltage, sits between them and a SynthKit face.
      </Tool>
      <Tool id="op1r" name="op1r" by="pcppcp" licence="GPL-3.0" back={OP1R_BACK}
        link={["https://github.com/pcppcp/op1r", "op1r on GitHub"]}>
        op1r is a community patcher for the firmware of the original OP-1, version R246. It runs in the browser. You bring your own firmware file, and op1r adds synths, effects and sequencers to it.
      </Tool>
      <Tool id="hundekraft" name="hundekraft" by="Hundekraft" licence="GPL-3.0"
        back={["https://hundekraft.github.io/op1-workshop/manual.html#recovery", "follow the steps under Go back in the hundekraft manual"]}
        link={["https://hundekraft.github.io/op1-workshop/manual.html", "The hundekraft manual"]}>
        hundekraft is a firmware for the original OP-1, built on op1r. Its workshop runs in the browser and sends the firmware to the OP-1 over USB.
      </Tool>
      <Tool id="op1-musica-obscura" name="op1-musica-obscura" by="ultralazr" licence="GPL-3.0 for the code, CC BY 4.0 for its sounds and screens" back={OP1R_BACK}
        link={["https://github.com/ultralazr/op1-musica-obscura", "op1-musica-obscura on GitHub"]}>
        op1-musica-obscura is six modules for op1r, two synths, two effects and two sequencers. op1r includes them, so its patcher adds them. The op1-musica-obscura repository holds their notes, screens and sounds.
      </Tool>
      <Tool id="fm1-firmware-hub" name="FM-1 Firmware Hub" by="Community firmware makers, not M-VAVE" licence="Each firmware's own"
        back={["https://thefirmwarehub.com/#official", "use the hub's Back to official button"]}
        link={["https://thefirmwarehub.com/", "thefirmwarehub.com"]}>
        The FM-1 Firmware Hub collects open-source firmware for M-VAVE's FM-1, an FM synth that plays DX7 sounds. It installs from Chrome or Edge over Web MIDI, which the <a href={href("midi")}>MIDI</a> page covers.
      </Tool>
      <Tool id="fm1-editor" replaces="They replace" name="fm1-editor.com" by="Community firmware makers, not M-VAVE" licence="Each firmware's own"
        back={["https://fm1-editor.com/firmware/", "install M-VAVE's stock firmware, as each listing's Going back note describes"]}
        link={["https://fm1-editor.com/firmware/", "The fm1-editor firmware list"]}>
        fm1-editor.com lists about 500 more firmwares for the FM-1. Each listing has a note on going back.
      </Tool>
      <Tool id="mpc-sdk" name="MPC Plugin Builder SDK" by="Akai Professional (inMusic)" licence="MIT"
        link={["https://github.com/inmusic-software/mpc-plugin-builder-sdk", "The SDK on GitHub"]}>
        Akai's SDK builds instrument and effect plugins for MPC and Force hardware, from MPC software 3.10.1. It is official, and it adds plugins without replacing the firmware.
      </Tool>
    </>
  )
}
