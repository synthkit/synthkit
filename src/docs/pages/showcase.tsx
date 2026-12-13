import * as React from "react"
import { Contact } from "@docs/contact"
import { ALL, href } from "@docs/nav"
import SHOWCASE from "@docs/showcase.json"

/* Showcase: instruments people build with SynthKit, curated, each linking out to the real thing (never into the
   Editor). The entries live in src/docs/showcase.json, newest first, and scripts/showcase-shots.mjs shoots each one's
   picture from the live build. The newest is drawn large, the rest two to a row under it. Each entry shows what a
   reader weighs before opening it: the picture, what it is, who made it, the software behind its sound, and the parts
   it is built from, each linking to its page. The data already carries kind, sound and parts, so when there are
   enough entries to need it, filters by those are a change to this page only. */
type Entry = (typeof SHOWCASE.entries)[number]
const PAGE = { title: "Showcase", lede: "Instruments people have built with SynthKit." }
const title = (id: string) => ALL.find((p) => p.id === id)?.title ?? id
/* An entry's url is always a full URL. One we host lives under synthkit.dev/showcase and opens in place; one on the
   maker's own site opens in a new tab, and its link names that site. */
const away = (url: string) => new URL(url).hostname !== "synthkit.dev"
/* an entry's links: away ones open in a new tab, and each open is counted (Umami, vite.config.ts) with the entry's id */
const out = (e: Entry) => ({ ...(away(e.url) ? { target: "_blank", rel: "noreferrer" } : {}), "data-umami-event": "Showcase play", "data-umami-event-entry": e.id })
const site = (url: string) => new URL(url).hostname.replace(/^www\./, "")

function Picture({ e, eager }: { e: Entry; eager?: boolean }) {
  return (
    <a href={e.url} {...out(e)} aria-label={`Open ${e.name}`}
      className="group block overflow-hidden rounded-[20px] border border-[var(--line)] bg-[var(--card)]">
      <img src={`/images/showcase/${e.id}.jpg`} alt={`${e.name}, ${e.kind.toLowerCase()}, seen from above.`} width={2400} height={1500}
        loading={eager ? "eager" : "lazy"} decoding="async"
        className="block h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.015]" />
    </a>
  )
}

function About({ e, large }: { e: Entry; large?: boolean }) {
  return (
    <div className="min-w-0">
      <h2 className={`m-0 font-semibold tracking-[-.02em] text-[var(--ink)] ${large ? "text-[32px] leading-[1.1]" : "text-[22px] leading-tight"}`}>
        <a href={e.url} {...out(e)} className="text-inherit no-underline hover:underline">{e.name}</a>
      </h2>
      <p className="mt-1.5 mb-0 text-[15px] text-[var(--ink2)]">{e.kind} by <a href={e.by.url} className="text-[var(--ink2)] underline-offset-2 hover:text-[var(--ink)]">{e.by.name}</a></p>
      <p className={`mt-4 mb-0 text-[var(--body)] ${large ? "text-[17px] leading-relaxed" : "text-[15px] leading-relaxed"}`}>{e.summary}</p>
      <dl className="mt-5 mb-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[14px]">
        <dt className="text-[var(--ink2)]">Sound</dt>
        <dd className="m-0 text-[var(--body)]">{e.sound.url ? <a href={e.sound.url} target="_blank" rel="noreferrer" className="text-[var(--ink)]">{e.sound.name}</a> : <span className="text-[var(--ink)]">{e.sound.name}</span>}, {e.sound.about}</dd>
        <dt className="text-[var(--ink2)]">Parts</dt>
        <dd className="m-0 flex flex-wrap gap-1.5">
          {e.parts.map((id) => (
            <a key={id} href={href(id)} className="rounded-md border border-[var(--line)] px-2 py-0.5 text-[13px] text-[var(--body)] no-underline hover:border-[var(--ink2)] hover:text-[var(--ink)]">{title(id)}</a>
          ))}
        </dd>
      </dl>
      <a href={e.url} {...out(e)}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-4 py-2 text-[14px] font-medium text-[var(--bg)] no-underline hover:opacity-90">
        {away(e.url) ? <>Play on {site(e.url)} <span aria-hidden>↗</span></> : <>Play {e.name} <span aria-hidden>→</span></>}
      </a>
    </div>
  )
}

export function ShowcasePage() {
  return (
    /* as wide as the footer under it, so the page's edges line up with its columns. The margins make up the footer's
       gutter with the padding the page already has round it. */
    <div className="mx-1 py-[9vh] sm:-mx-1 md:mx-[max(16px,calc((100vw-1248px)/2-24px))]">
      <h1 className="m-0 text-[clamp(32px,4vw,44px)] font-semibold leading-[1.05] tracking-[-.03em] text-[var(--ink)]">{PAGE.title}</h1>
      <p className="mt-4 mb-0 max-w-[620px] text-[19px] leading-relaxed text-[var(--body)]">{PAGE.lede}</p>

      {/* every entry the same way: its picture beside what it is, newest first, a keyline between */}
      <div className="mt-12">
        {SHOWCASE.entries.map((e, i) => (
          <article key={e.id} className={`grid items-center gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] ${i ? "mt-16 border-t border-[var(--line)] pt-16" : ""}`}>
            <Picture e={e} eager={i === 0} />
            <About e={e} large />
          </article>
        ))}
      </div>

      <section className="mt-16 border-t border-[var(--line)] pt-16">
        <h2 className="m-0 text-[22px] font-semibold tracking-[-.02em] text-[var(--ink)]">Built something?</h2>
        <p className="mt-3 mb-0 max-w-[620px] text-[16px] leading-relaxed text-[var(--body)]">
          Send a link to <Contact className="text-[var(--ink)]" />. We're after playable instruments of your own design. Want a head start? Install one of the <a href={href("in-4")} className="text-[var(--ink)]">kits</a> and rework it.
        </p>
      </section>
    </div>
  )
}
