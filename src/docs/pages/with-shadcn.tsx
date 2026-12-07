import * as React from "react"
import { Case } from "@/components/synthkit/case"
import { Dial } from "@/components/synthkit/dial"
import { Display } from "@/components/synthkit/display"
import { Button } from "@site/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@site/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@site/components/ui/dropdown-menu"
import { Input } from "@site/components/ui/input"
import { Label } from "@site/components/ui/label"
import { PageHead, H2, P, Preview, Code, Install, Table } from "@docs/page"
import { href } from "@docs/nav"
import REGISTRY from "../../../registry.json"

/* The theme as the registry item installs it, so the demo and the table can't drift from it. Its meta names the
   token behind each value (scripts/registry-items.mjs). */
type Vars = Record<string, string>
const THEME = REGISTRY.items.find((i) => i.name === "shadcn-theme") as unknown as { cssVars: { theme: Vars; light: Vars; dark: Vars }; meta: { tokens: { light: Vars; dark: Vars } } }
const decls = (vars: Vars) => Object.entries(vars).map(([k, v]) => `--${k}:${v}`).join(";")
/* the demo wears the theme as a project would: light on its own, dark under the site's dark theme */
const DEMO_CSS = `.sk-shadcn{${decls(THEME.cssVars.light)};font-family:${THEME.cssVars.theme["font-sans"]}}[data-theme=dark] .sk-shadcn{${decls(THEME.cssVars.dark)}}`

/** A theme value in words: the token it reads ("carbon"), at an alpha ("carbon 12%") or lifted ("graphite +18"). */
function token(spec: string) {
  const ref = /^var\(--(sk-[a-z-]+)\)$/.exec(spec)
  const [name, mod] = ref ? [ref[1].slice(3)] : spec.split(" ")
  return <><code className="whitespace-nowrap">--sk-{name}</code>{mod?.endsWith("%") ? ` at ${mod}` : mod ? ", lighter" : ""}</>
}
/* one row for each pair of values, naming every shadcn variable that takes it */
const ROWS = (() => {
  const light = (k: string) => THEME.meta.tokens.light[k] ?? THEME.cssVars.light[k]
  const rows = new Map<string, string[]>()
  for (const k of Object.keys(THEME.cssVars.light)) {
    const key = `${light(k)}|${THEME.meta.tokens.dark[k] ?? ""}`
    rows.set(key, [...(rows.get(key) ?? []), k])
  }
  return [...rows].map(([key, names]) => {
    const [l, d] = key.split("|")
    return [<span className="whitespace-normal">{names.map((n, i) => <React.Fragment key={n}>{i ? ", " : ""}<code>--{n}</code></React.Fragment>)}</span>, token(l), d ? token(d) : "Same"]
  })
})()

const KNOBS = ["Cutoff", "Res", "Env", "Glide", "Level"] as const
type Sound = Record<(typeof KNOBS)[number], number>
const PRESETS: { name: string; sound: Sound }[] = [
  { name: "Night pluck", sound: { Cutoff: 38, Res: 62, Env: 70, Glide: 0, Level: 75 } },
  { name: "Rubber bass", sound: { Cutoff: 22, Res: 30, Env: 40, Glide: 25, Level: 85 } },
  { name: "Glass lead", sound: { Cutoff: 74, Res: 45, Env: 20, Glide: 55, Level: 65 } },
]

const CODE = `<Case aria-label="Synth" cols={5} rows={2.25}>
  <Display at="1,1" span="5x1" flush label="Preset" value={name} />
  {KNOBS.map((k, i) => (
    <Dial key={k} at={\`\${i + 1},2.25\`} flush knob="cylinder" label={k} value={sound[k]} onValueChange={(v) => setSound({ ...sound, [k]: v })} />
  ))}
</Case>

<Card>
  <CardHeader>
    <CardTitle>Presets</CardTitle>
    <CardDescription>Save the sound as it is, or load one.</CardDescription>
    <CardAction>
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="outline">Load</Button></DropdownMenuTrigger>
        <DropdownMenuContent>
          {presets.map((p) => <DropdownMenuItem key={p.name} onSelect={() => load(p)}>{p.name}</DropdownMenuItem>)}
        </DropdownMenuContent>
      </DropdownMenu>
    </CardAction>
  </CardHeader>
  <CardContent>
    <Label htmlFor="name">Name</Label>
    <Input id="name" value={draft} onChange={(e) => setDraft(e.target.value)} />
  </CardContent>
  <CardFooter><Button onClick={save}>Save</Button></CardFooter>
</Card>`

function PresetDemo() {
  const [presets, setPresets] = React.useState(PRESETS)
  const [name, setName] = React.useState(PRESETS[0].name)
  const [draft, setDraft] = React.useState(PRESETS[0].name)
  const [sound, setSound] = React.useState(PRESETS[0].sound)
  const [box, setBox] = React.useState<HTMLDivElement | null>(null)
  const load = (p: (typeof PRESETS)[number]) => { setName(p.name); setDraft(p.name); setSound(p.sound) }
  const save = () => {
    const p = { name: draft.trim() || "Untitled", sound }
    setPresets((all) => [...all.filter((x) => x.name !== p.name), p])
    setName(p.name)
  }
  return (
    <div ref={setBox} className="sk-shadcn flex flex-wrap items-center justify-center gap-8">
      <style>{DEMO_CSS}</style>
      <Case aria-label="Synth" cols={5} rows={2.25}>
        <Display at="1,1" span="5x1" flush label="Preset" value={name} />
        {KNOBS.map((k, i) => (
          <Dial key={k} at={`${i + 1},2.25`} flush knob="cylinder" label={k} value={sound[k]} onValueChange={(v) => setSound({ ...sound, [k]: v })} />
        ))}
      </Case>
      <Card className="w-72 text-left">
        <CardHeader>
          <CardTitle>Presets</CardTitle>
          <CardDescription>Save the sound as it is, or load one.</CardDescription>
          <CardAction>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild><Button variant="outline">Load</Button></DropdownMenuTrigger>
              <DropdownMenuContent container={box} align="end">
                {presets.map((p) => <DropdownMenuItem key={p.name} onSelect={() => load(p)}>{p.name}</DropdownMenuItem>)}
              </DropdownMenuContent>
            </DropdownMenu>
          </CardAction>
        </CardHeader>
        <CardContent className="grid gap-2">
          <Label htmlFor="preset-name">Name</Label>
          <Input id="preset-name" value={draft} onChange={(e) => setDraft(e.target.value)} />
        </CardContent>
        <CardFooter><Button onClick={save}>Save</Button></CardFooter>
      </Card>
    </div>
  )
}

export function WithShadcn() {
  return (
    <>
      <PageHead title="With shadcn" lede="SynthKit has the controls on the instrument, and shadcn has the rest of the app, such as menus, dialogs and forms. The two install side by side, and an optional theme makes them match." />
      <Preview minH={340} code={CODE}>
        <PresetDemo />
      </Preview>
      <H2 id="which-button">Which Button</H2>
      <P>SynthKit and shadcn each have a Button, a Switch and a Toggle. SynthKit's install to <code>components/synthkit/</code> and shadcn's to <code>components/ui/</code>, so both fit in one project. Import each from its own folder. Use SynthKit's on the instrument, where a hand would press it. Use shadcn's in a dialog, a form or a menu.</P>
      <Code>{`import { Button } from "@/components/ui/button"                  // Save, in a dialog
import { Button as SkButton } from "@/components/synthkit/button" // Start, on the case`}</Code>
      <H2 id="theme">Match shadcn's theme</H2>
      <P>SynthKit's styles apply only inside its own parts, so shadcn's components keep your theme. To make them match SynthKit, as in the demo, run this command.</P>
      <Install name="shadcn-theme" />
      <P><b className="text-[var(--ink)]">It replaces your shadcn theme.</b> It writes shadcn's colours, radius and font into your global CSS, for light and dark, in place of the values there. If your app has a theme of its own, keep it: SynthKit works without this one. Commit your work before you run it, so you can go back.</P>
      <H2 id="what-it-sets">What it sets</H2>
      <P>Each shadcn variable takes a SynthKit token. The page is the canvas, the parts' own background. Ink is Carbon, and cards and menus are Chalk. In dark, the page is Carbon and cards are Graphite. The focus ring is Active, the colour of the parts' focus line. The font is Archivo, the parts' own.</P>
      <Table head={["shadcn variable", "Light", "Dark"]} rows={ROWS} />
      <H2 id="setting-it">Setting it</H2>
      <P>The radius and the font read their tokens, so set <code>--sk-radius</code> or <code>--sk-font</code> and shadcn follows. The colours are the tokens' values, written into your CSS, so change one there. The dark values apply under shadcn's <code>.dark</code> class. The parts keep their own <a href={href("materials")}>material</a> in either theme. To change it, set <code>material</code> on <code>&lt;SynthKit&gt;</code>.</P>
    </>
  )
}
