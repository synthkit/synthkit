import * as React from "react"

/** A full-width page outside the docs, such as the Editor, Showcase and the 404: a title and a few
    short paragraphs. */
export function Full({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[640px] py-[12vh]">
      <h1 className="m-0 text-[clamp(32px,4vw,44px)] font-semibold leading-[1.05] tracking-[-.03em] text-[var(--ink)]">{title}</h1>
      <div className="mt-5 space-y-3 text-[19px] leading-relaxed text-[var(--body)] [&_a]:text-[var(--ink)]">{children}</div>
    </div>
  )
}
