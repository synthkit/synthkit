import { href } from "@docs/nav"
import { Full } from "@docs/full"

/* The Editor isn't built yet. Full width, outside the docs. */
export function EditorPage() {
  return (
    <Full title="Editor">
      <p>The Editor is where you'll lay out an instrument from SynthKit parts. You can start from a blank case or from a kit. It isn't open yet.</p>
      <p>Until then, start with <a href={href("installation")}>Installation</a> and <a href={href("building")}>Building an instrument</a>. The <a href={href("in-4")}>kits</a> show how parts combine.</p>
    </Full>
  )
}
