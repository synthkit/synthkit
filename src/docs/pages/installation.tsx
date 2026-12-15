import { PageHead, H2, P, Code, Install } from "@docs/page"
import { href } from "@docs/nav"
import { SETUP } from "@docs/setup"

export function Installation() {
  return (
    <>
      <PageHead title="Installation" lede="SynthKit installs with the shadcn command, which copies its parts into your project as source code. Give your coding agent one prompt, or follow the same steps by hand." />
      <H2 id="agent">With your agent</H2>
      <P>Copy this prompt into your coding agent, such as Claude Code, Codex or Cursor, and replace the last line with what you want. The agent reads the install steps and every part's props from <a href="/llms-full.txt">llms-full.txt</a>, sets up your project and builds it.</P>
      <Code lang="text" file="prompt">{SETUP + "<what you want to build>"}</Code>
      <P>The steps below are the ones it follows.</P>
      <H2 id="shadcn" step={1}>Set up shadcn</H2>
      <P>Start from a React project with Tailwind 4 and the <code>@/*</code> import alias. For a new project, <a href="https://ui.shadcn.com/docs/installation">shadcn's installation</a> for your framework, such as Vite or Next.js, sets up both. On TypeScript 7, which a new Vite app has, give <code>paths</code> alone: it rejects the guide's <code>baseUrl</code>. If it doesn't use shadcn yet, run its init command. <code>-d</code> takes the default base and preset; any base works, because the parts bring their own Radix.</P>
      <Code lang="bash">npx shadcn@latest init -d</Code>
      <H2 id="registry" step={2}>Add the registry</H2>
      <P>Open <code>components.json</code> and add <code>@synthkit</code> under <code>registries</code>. This tells the shadcn command where to find SynthKit's parts.</P>
      <Code lang="json" file="components.json">{`{
  "registries": {
    "@synthkit": "https://synthkit.dev/r/{name}.json"
  }
}`}</Code>
      <H2 id="parts" step={3}>Add parts</H2>
      <Install name={["key", "dial", "display"]} />
      <P>This adds a Key, a Dial and a Display to <code>components/synthkit/</code>, and the shared code they need to <code>lib/</code>. It installs <code>@synthkit/styles</code> from npm, which holds the stylesheets and fonts, and imports what the parts need in your global CSS, <code>globals.css</code> in Next or <code>src/index.css</code> in Vite:</P>
      <Code lang="css" file="globals.css">{`@import "tailwindcss";
@import "@synthkit/styles/fonts.css";
@import "@synthkit/styles/synthkit.css";
@import "@synthkit/styles/key.css";
@import "@synthkit/styles/dial.css";
@import "@synthkit/styles/display.css";`}</Code>
      <P>Name the parts you want in the same way; most add a stylesheet line of their own. Without <code>synthkit.css</code>, the parts show unstyled and SynthKit says so in the console. shadcn's own components stay in <code>components/ui/</code>, so the two never clash.</P>
      <P><a href={href("glossary", "block")}>Blocks</a>, such as <code>@synthkit/keypad</code>, install the same way to <code>components/synthkit/blocks/</code>, and <a href={href("glossary", "kit")}>kits</a>, such as <code>@synthkit/in-1</code>, to <code>components/synthkit/kits/</code>, each with the parts it uses. The parts click as you play them with nothing more; for synth voices and drums, add <code>@synthkit/sounds</code>.</P>
      <H2 id="use" step={4}>Use a part</H2>
      <P>Import it from <code>components/synthkit/</code> and render it. Like any controlled input, it takes a <code>value</code> and calls <code>onValueChange</code> as you turn it.</P>
      <Code file="tempo.tsx">{`import * as React from "react"
import { Dial } from "@/components/synthkit/dial"

export function Tempo() {
  const [bpm, setBpm] = React.useState(120)
  return <Dial label="Tempo" min={60} max={200} value={bpm} onValueChange={setBpm} />
}`}</Code>
      <H2 id="shadcn-theme" step={5}>Match shadcn's theme (optional)</H2>
      <P>To give shadcn's components SynthKit's colours, corners and type, install the theme. It replaces the shadcn theme in your global CSS, so skip this step if your app has a theme of its own. <a href={href("with-shadcn")}>With shadcn</a> shows what it sets.</P>
      <Install name="shadcn-theme" />
      <H2 id="fonts">Fonts</H2>
      <P>The parts set legends and print in Archivo, and values in Azeret Mono. Major Mono Display draws the numbers on vector and glass screens, and Doto draws the dot-matrix screen. They come with <code>@synthkit/styles</code>, and your app serves them itself. To use other fonts, set the <a href={href("tokens", "all")}>font tokens</a>.</P>
      <H2 id="browsers">Browsers</H2>
      <P>SynthKit works in current Chrome, Edge, Safari and Firefox. <a href={href("tokens", "all")}>Corner smoothing</a> uses the CSS property <code>corner-shape</code>. A browser without it draws plain rounded corners at the same radius. Sound plays through Web Audio from the first press.</P>
      <H2 id="next">Next</H2>
      <P><a href={href("building")}>Building an instrument</a> puts parts in a case, and <a href={href("wiring")}>Wiring it up</a> connects them to your app. To see a whole instrument, open a <a href={href("in-4")}>kit</a>.</P>
    </>
  )
}
