import { href } from "@docs/nav"
import { Full } from "@docs/full"

/* The Editor isn't built yet. Full width, outside the docs. */
export function EditorPage() {
  return (
    <Full title="Editor">
      <p>The Editor is where you'll lay out an instrument from SynthKit parts. You can start from a blank case or from a kit. It isn't open yet.</p>
      <p>Until it opens, take the code for a <a href={href("in-4")}>kit</a>, or build one part at a time with the <a href={href("quick-start")}>Quick start</a>.</p>
    </Full>
  )
}
