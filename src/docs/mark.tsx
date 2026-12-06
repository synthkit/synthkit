/** A small word set beside a name: New beside a part that joined since the last release, Soon beside the Editor. */
export function Mark({ children }: { children: string }) {
  return (
    <span className="ml-1.5 inline-block rounded-[5px] border border-[var(--line)] px-1 py-px align-[1px] font-mono text-[9.5px] font-medium uppercase leading-[1.3] tracking-[.08em] text-[var(--ink2)]">
      {children}
    </span>
  )
}
