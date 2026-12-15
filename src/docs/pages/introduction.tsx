import * as React from "react"
import { PageHead, H2, P, Preview } from "@docs/page"
import { SynthKit } from "@/lib/synthkit"
import { Recorder } from "@/components/synthkit/kits/recorder"
import { RECORDER_CASE_CODE } from "@docs/kits/code"
import { NAV, href } from "@docs/nav"

/* The guides, in reading order. */
const GUIDES: [string, string][] = [
  ["building", "How a case holds parts on a grid, and the layers in front of it and behind it."],
  ["wiring", "How parts connect to your app's state, show what it does and play."],
  ["materials", "The finish and colour of each surface, and the one sun that lights them."],
  ["state", "How a lit indicator shows that a part is on, in one of six tones."],
  ["behaviour", "How parts move, act and sound, and what keyboard and screen reader users get."],
  ["with-shadcn", "How SynthKit and shadcn's components share a project, and a theme that makes them match."],
]

export function Introduction() {
  const pages = NAV.flatMap((g) => g.pages)
  const title = (id: string) => pages.find((p) => p.id === id)?.title ?? id
  const parts = NAV.find((g) => g.group === "Components")!.pages
  const comp = NAV.find((g) => g.group === "Components")!
  const about: Record<string, string> = { Controls: "Parts you press, turn or slide.", Readouts: "Parts you only read.", "Building pieces": "The case and stage, and the fixtures and print on them." }
  const sets = comp.sets!.map(([t, list]) => [t, about[t], list] as const)
  return (
    <>
      <PageHead title="SynthKit" lede="SynthKit is a set of synth controls for the web. Its keys, knobs, faders, pads and screens look, move and sound like real hardware." />
      <P>If a synth, drum machine or sampler has a control, SynthKit has it too. SynthKit is a shadcn registry for React. It holds only controls you could touch, so menus, dialogs and tables come from shadcn.</P>
      <SynthKit material="studio"><Preview minH={480} code={RECORDER_CASE_CODE}><Recorder scene={null} shortcuts={false} /></Preview></SynthKit>
      <P>The IN-1 Recorder above is a <a href={href("glossary", "kit")}>kit</a>, a finished instrument made only of SynthKit parts. Press Play, the key with the triangle, then mix its four tracks with the faders. More are in <a href={href("in-4")}>Kits</a>.</P>
      <P>SynthKit is free under the MIT licence. Use, change and ship its parts in any project, paid or free. The SynthKit name and logo are not part of the licence.</P>
      <P>To build your own instrument, set SynthKit up on <a href={href("installation")}>Installation</a>, with your coding agent or by hand. Then <a href={href("building")}>Building an instrument</a> lays one out, and <a href={href("wiring")}>Wiring it up</a> makes it work.</P>
      <H2 id="guides">Guides</H2>
      <dl className="m-0 my-3 grid max-w-[70ch] gap-x-8 gap-y-3 sm:grid-cols-[220px_1fr]">
        {GUIDES.map(([id, d]) => (
          <React.Fragment key={id}>
            <dt><a href={href(id)} className="font-semibold text-[var(--ink)]">{title(id)}</a></dt>
            <dd className="m-0 text-[17px] leading-relaxed text-[var(--body)]">{d}</dd>
          </React.Fragment>
        ))}
      </dl>
      <P>To make an instrument play, connect its keys to a synth voice and its pads to drums. <a href={href("basics")}>Audio basics</a> shows how.</P>
      <H2 id="parts">The parts</H2>
      <div className="grid gap-3 sm:grid-cols-3">
        {sets.map(([t, d, list]) => (
          <div key={t} className="rounded-2xl border border-[var(--line)] p-5">
            <div className="font-semibold text-[var(--ink)]">{t}</div>
            <div className="mb-2 mt-1 text-[14px] text-[var(--body)]">{d}</div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[15px]">{list.map((p) => <a key={p.id} href={href(p.id)} className="text-[var(--ink)]">{p.title}</a>)}</div>
          </div>
        ))}
      </div>
    </>
  )
}
