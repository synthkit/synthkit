import * as React from "react"
import { SynthKit, type Material } from "@/lib/synthkit"
import { Dial } from "@/components/synthkit/dial"
import { PageHead, H2, P, Code, Install } from "@docs/page"
import { href } from "@docs/nav"

export function Installation() {
  return (
    <>
      <PageHead title="Installation" lede="SynthKit is a shadcn registry. The shadcn command copies its parts into your project as source code, so you can change them." />
      <P>Start from a React project with Tailwind 4 and shadcn set up. For a new one, follow <a href="https://ui.shadcn.com/docs/installation">shadcn's installation</a> for your framework, such as Vite or Next.js.</P>
      <H2 id="registry" step={1}>Add the registry</H2>
      <P>Open <code>components.json</code> and add <code>@synthkit</code> under <code>registries</code>. This tells the shadcn command where to find SynthKit's parts.</P>
      <Code lang="json" file="components.json">{`{
  "registries": {
    "@synthkit": "https://synthkit.dev/r/{name}.json"
  }
}`}</Code>
      <H2 id="foundation" step={2}>Install the foundation</H2>
      <P>Run this command. It adds the base theme, <code>styles/synthkit.css</code>, and the shared code, <code>lib/synthkit.tsx</code>. Every part needs them, so the command also adds them with your first part.</P>
      <Install name="synthkit" />
      <H2 id="css" step={3}>Import the base theme and fonts</H2>
      <Code lang="css" file="globals.css">{`@import "tailwindcss";
@import "../styles/synthkit.css";`}</Code>
      <P>Import the base theme in your global CSS, after Tailwind, as above. The path runs from that file to the <code>styles</code> folder the command made: in a Vite app, where the CSS is <code>src/index.css</code>, it is <code>./styles/synthkit.css</code>. Then load the four fonts in your page's <code>&lt;head&gt;</code>. The parts use Archivo for legends and print, and Azeret Mono for values. Major Mono Display draws the numbers on vector and glass screens, and Doto draws the dot-matrix screen. To use other fonts, set the <a href={href("tokens", "all")}>font tokens</a>.</P>
      <Code lang="html" file="index.html">{`<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,100..900&family=Azeret+Mono:wght@300..800&family=Major+Mono+Display&family=Doto:wght@500..900&display=swap" rel="stylesheet">`}</Code>
      <H2 id="parts" step={4}>Add parts</H2>
      <Install name={["key", "dial", "display"]} />
      <P>This command adds a Key, a Dial and a Display. Name the parts you want in the same way. Parts install to <code>components/synthkit/</code>. shadcn's own Button, Checkbox, Switch and Input stay in <code>components/ui/</code>, so the two never clash.</P>
      <P><a href={href("glossary", "block")}>Blocks</a> and <a href={href("glossary", "kit")}>kits</a> install the same way, whole. <code>@synthkit/in-5</code> adds the IN-5 Rubber synth and every part it uses, to change as you like. Each comes with one stylesheet to import after Tailwind, which brings the base theme and its parts' stylesheets.</P>
      <P>Each part has its own stylesheet in <code>styles/synthkit/</code>, so your CSS holds only the parts you use. Import one line for each part, after the base theme.</P>
      <Code lang="css" file="globals.css">{`@import "tailwindcss";
@import "../styles/synthkit.css";
@import "../styles/synthkit/key.css";
@import "../styles/synthkit/dial.css";
@import "../styles/synthkit/display.css";`}</Code>
      <P>The part stylesheets can follow the base theme in any order. A part built from another part needs that part's stylesheet too. Segmented needs <code>key.css</code>, and Encoder needs <code>dial.css</code>. Keybed needs <code>key.css</code> and <code>case.css</code>. Blank and Encoder have no stylesheet of their own.</P>
      <Code file="tempo.tsx">{`import * as React from "react"
import { Dial } from "@/components/synthkit/dial"

export function Tempo() {
  const [bpm, setBpm] = React.useState(120)
  return <Dial label="Tempo" min={60} max={200} value={bpm} onValueChange={setBpm} />
}`}</Code>
      <H2 id="browsers">Browsers</H2>
      <P>SynthKit works in current Chrome, Edge, Safari and Firefox. <a href={href("corners", "smoothing")}>Corner smoothing</a> uses the CSS property <code>corner-shape</code>. A browser without it draws plain rounded corners at the same radius. Sound plays through Web Audio from the first press.</P>
      <H2 id="provider">Defaults for a region</H2>
      <P><code>&lt;SynthKit&gt;</code> sets defaults for the parts inside it. It sets their <a href={href("glossary", "material")}>material</a>, a named finish and colour, and their <a href={href("glossary", "density")}>density</a>, the size of a cell. It also sets whether they make a sound, and where the <a href={href("glossary", "sun")}>sun</a> is. A prop set on a part still wins.</P>
      <Code>{`<SynthKit material="night" density="compact" silent={false}>
  <App />
</SynthKit>`}</Code>
      <H2 id="ai">For AI tools</H2>
      <P>Building with an AI tool? Point it at <a href="/llms.txt">synthkit.dev/llms.txt</a>. It lists every page, with what each one covers. <a href="/llms-full.txt">llms-full.txt</a> adds every part's props and every block and kit, so the tool can build without the site.</P>
      <H2 id="next">Next</H2>
      <P><a href={href("quick-start")}>Quick start</a> puts a Dial in your app and then in a case.</P>
    </>
  )
}
