import * as React from "react"
import { SynthKit } from "@/lib/synthkit"
import { Key } from "@/components/synthkit/key"
import { Display } from "@/components/synthkit/display"
import { Case } from "@/components/synthkit/case"
import { Print } from "@/components/synthkit/print"
import { PageHead, H2, H3, P, Preview, Props } from "@docs/page"

export function Corners() {
  const box = (r: number, extra: React.CSSProperties = {}) => ({ borderRadius: r, ...extra } as React.CSSProperties)
  return (
    <>
      <PageHead title="Corners" lede="SynthKit's corners are concentric, and smoothed so each curve eases into its straight edge. You need this page only to put parts in a card of your own, or to match them in Figma." />
      <H2 id="concentric">Concentric corners</H2>
      <P><b className="text-[var(--ink)]">Outer radius = inner radius + the gap between them.</b> When a rounded shape sits inside a rounded container, the container's radius is the inner radius plus the padding. Corners that follow this rule are concentric. With the same radius for both, the band between them thickens at the corners. With too large an outer radius, the band pinches thin.</P>
      <Preview minH={260} lang="css" code={`/* outer = inner + gap */
.container { padding: 24px; border-radius: calc(var(--inner) + 24px); }
.child     { border-radius: var(--inner); }`}>
        {[["Same radius", 32, "band thickens at corners"], ["Outer = inner + gap", 56, "even band, concentric"], ["Outer too large", 80, "band pinches at corners"]].map(([t, outer, note]) => (
          <figure key={t as string} className="m-0 flex flex-col items-center gap-3">
            <div className="bg-[#1b1b1c] p-6" style={box(outer as number)}><div className="size-[112px] bg-[#eceae5]" style={box(32)} /></div>
            <figcaption className="text-center text-[13px]"><b className="font-medium">{t}</b><br /><span className="font-mono text-[11px] text-[var(--ink2)]">outer {outer} · inner 32 · gap 24</span><br /><span className="text-[12px] text-[var(--ink2)]">{note}</span></figcaption>
          </figure>
        ))}
      </Preview>
      <H3 id="how-synthkit-applies-it">How SynthKit applies it</H3>
      <Props head={["Layer", "Radius", "Default", ""]} rows={[
        ["Part", "r", "8px", "The part itself, set by --sk-radius."],
        ["Bed", "r + seam", "10px", "The bed's margin round the parts is one seam, so its corners follow the parts'."],
        ["Case", "bed + frame", "26px", "The frame, --sk-frame, is twice the radius by default. So the outer and inner corners stay in proportion."],
        ["Display glass", "r − inset", "2px (minimum)", "The screen inside a Display's body."],
        ["Your containers", "child + padding", "yours to set", "A card round parts takes the part radius plus its padding."],
      ]} />
      <H2 id="smoothing">Smoothed corners</H2>
      <P>A plain rounded corner is a quarter circle, so the curve starts suddenly where it meets the straight edge. A smoothed corner eases into the edge. SynthKit uses <b className="text-[var(--ink)]">60% smoothing</b>. It keeps the radius you set, and draws the corner over 1.6 times that length. The corner's shape is a superellipse, a curve between a circle and a square. Browsers without <code>corner-shape</code> draw plain round corners.</P>
      <Preview minH={300} lang="css" code={`:root { --sk-smoothing: .6; }   /* 0 = plain round, .6 = iOS */

/* what the theme computes from it */
border-radius: calc(r * (1 + s));
corner-shape: superellipse(log(log(2) / log(1 / (1 − 0.2929 / (1 + s))), 2));   /* s = .6 → 1.78 */`}>
        {[["0% · round", "0"], ["60% · continuous", ".6"]].map(([t, sm]) => (
          <figure key={t} className="m-0 flex flex-col items-center gap-3" style={{ ["--sk-smoothing" as any]: sm }}>
            <Key span="2x2" legend="Aa" />
            <figcaption className="font-mono text-[12px] text-[var(--ink2)]">{t}</figcaption>
          </figure>
        ))}
      </Preview>
      <H3 id="matching-figma">Matching Figma</H3>
      <P>In Figma, set the same corner radius, and set Corner smoothing to 60%. The theme turns <code>--sk-smoothing</code> into the matching superellipse. So the design and the build agree.</P>
    </>
  )
}
