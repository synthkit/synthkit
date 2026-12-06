import { href } from "@docs/nav"
import { Full } from "@docs/full"

/* Other people's builds, curated. Marked Soon until it has entries, as the Editor is. */
export function ShowcasePage() {
  return (
    <Full title="Showcase">
      <p>Showcase is a collection of instruments other people build with SynthKit. Each entry links to the real thing. It has no entries yet.</p>
      <p>To build your own, start from a <a href={href("in-4")}>kit</a>.</p>
    </Full>
  )
}
