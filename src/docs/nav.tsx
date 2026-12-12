import * as React from "react"
import { Introduction } from "@docs/pages/introduction"
import { AudioBasics } from "@docs/pages/audio-basics"
import { Engines } from "@docs/pages/engines"
import { Midi } from "@docs/pages/midi"
import { PluginsAndHardware } from "@docs/pages/plugins-and-hardware"
import { Installation } from "@docs/pages/installation"
import { QuickStart } from "@docs/pages/quick-start"
import { Materials } from "@docs/pages/materials"
import { Building } from "@docs/pages/building"
import { Sunlight } from "@docs/pages/sun"
import { Behaviour } from "@docs/pages/behaviour"
import { State } from "@docs/pages/state"
import { KeyPage } from "@docs/pages/key"
import { TogglePage } from "@docs/pages/toggle"
import { SegmentedPage } from "@docs/pages/segmented"
import { KeybedPage } from "@docs/pages/keybed"
import { ButtonPage } from "@docs/pages/button"
import { DialPage } from "@docs/pages/dial"
import { EncoderPage } from "@docs/pages/encoder"
import { RecordPlayerPage } from "@docs/pages/record-player"
import { DiscPlayerPage } from "@docs/pages/disc-player"
import { SelectorPage } from "@docs/pages/selector"
import { RollerPage } from "@docs/pages/roller"
import { WheelPage } from "@docs/pages/wheel"
import { RibbonPage } from "@docs/pages/ribbon"
import { StickPage } from "@docs/pages/stick"
import { FaderPage } from "@docs/pages/fader"
import { SlideSwitchPage } from "@docs/pages/slide-switch"
import { SwitchPage } from "@docs/pages/switch"
import { DisplayPage } from "@docs/pages/display"
import { MeterPage } from "@docs/pages/meter"
import { LampPage } from "@docs/pages/lamp"
import { PadPage } from "@docs/pages/pad"
import { JackPage } from "@docs/pages/jack"
import { SlideRulePage } from "@docs/pages/slide-rule"
import { GaugePage } from "@docs/pages/gauge"
import { StagePage } from "@docs/pages/stage"
import { CasePage } from "@docs/pages/case"
import { BlankPage } from "@docs/pages/blank"
import { GrillePage } from "@docs/pages/grille"
import { ScrewPage } from "@docs/pages/screw"
import { PrintPage } from "@docs/pages/print"
import { SynthPage } from "@docs/pages/synth"
import { KeyboardPage } from "@docs/pages/keyboard"
import { RecorderPage } from "@docs/pages/recorder"
import { GrooveboxPage } from "@docs/pages/groovebox"
import { RubberSynthPage } from "@docs/pages/rubber-synth"
import { Tokens } from "@docs/pages/tokens"
import { Glossary } from "@docs/pages/glossary"
import { WithShadcn } from "@docs/pages/with-shadcn"
import SHOWCASE from "@docs/showcase.json"
import { SharedProps } from "@docs/pages/shared-props"
import { Palette } from "@docs/pages/palette"
import { Glyphs } from "@docs/pages/glyphs"
import { KeypadPage } from "@docs/pages/keypad"
import { PadBankPage } from "@docs/pages/pad-bank"
import { StepGridPage } from "@docs/pages/step-grid"
import { ComponentsOverview } from "@docs/pages/components"
import { EditorPage } from "@docs/pages/editor"
import { ShowcasePage } from "@docs/pages/showcase"
import { SETS, setOf } from "@docs/sets"

/* The one sidebar, in this order: getting started, guides named for what
   you're doing and reference (the Docs section), the components from A to Z after their overview, the blocks, the
   kits, and audio. */
export type Page = {
  id: string
  title: string
  render: () => React.ReactNode
  /** The name in the sidebar, Previous and Next, and search, where it differs from the page's own title. */
  label?: string
  /** Joined the released list since the last release: a New marker shows beside it in the sidebar and on the
      Components overview. Comes off at the next release. */
  isNew?: boolean
  /** The picture a link to the page unfurls to, 1200×630, with its alt text, where it differs from the site's own
      (index.html). The build writes it into the page's own <head> (vite.config.ts, routes()). */
  image?: { src: string; alt: string }
}
/** The name a page goes by in the sidebar. */
export const labelOf = (p: Page) => p.label ?? p.title
const parts: Page[] = [
  { id: "blank", title: "Blank", render: BlankPage },
  { id: "button", title: "Button", render: ButtonPage },
  { id: "case", title: "Case", render: CasePage },
  { id: "dial", title: "Dial", render: DialPage },
  { id: "disc-player", title: "DiscPlayer", render: DiscPlayerPage },
  { id: "display", title: "Display", render: DisplayPage },
  { id: "encoder", title: "Encoder", render: EncoderPage },
  { id: "fader", title: "Fader", render: FaderPage },
  { id: "gauge", title: "Gauge", render: GaugePage, isNew: true },
  { id: "grille", title: "Grille", render: GrillePage },
  { id: "jack", title: "Jack", render: JackPage },
  { id: "key", title: "Key", render: KeyPage },
  { id: "keybed", title: "Keybed", render: KeybedPage },
  { id: "lamp", title: "Lamp", render: LampPage },
  { id: "meter", title: "Meter", render: MeterPage },
  { id: "pad", title: "Pad", render: PadPage },
  { id: "print", title: "Print", render: PrintPage },
  { id: "record-player", title: "RecordPlayer", render: RecordPlayerPage },
  { id: "ribbon", title: "Ribbon", render: RibbonPage },
  { id: "roller", title: "Roller", render: RollerPage },
  { id: "screw", title: "Screw", render: ScrewPage },
  { id: "segmented", title: "Segmented", render: SegmentedPage },
  { id: "selector", title: "Selector", render: SelectorPage },
  { id: "slide-rule", title: "SlideRule", render: SlideRulePage },
  { id: "slide-switch", title: "SlideSwitch", render: SlideSwitchPage },
  { id: "stage", title: "Stage", render: StagePage },
  { id: "stick", title: "Stick", render: StickPage },
  { id: "switch", title: "Switch", render: SwitchPage },
  { id: "toggle", title: "Toggle", render: TogglePage },
  { id: "wheel", title: "Wheel", render: WheelPage },
]
/** The Components overview, first in its group above the parts. */
const overview: Page = { id: "components", title: "Components", label: "Overview", render: ComponentsOverview }
export type Group = { group: string; pages: Page[]; sets?: [string, Page[]][]; first?: Page }
export const NAV: Group[] = [
  { group: "Get started", pages: [
    { id: "introduction", title: "Introduction", render: Introduction },
    { id: "installation", title: "Installation", render: Installation },
    { id: "quick-start", title: "Quick start", render: QuickStart },
  ] },
  { group: "Guides", pages: [
    { id: "building", title: "Building an instrument", render: Building },
    { id: "materials", title: "Materials and colour", render: Materials },
    { id: "sun", title: "Sunlight", render: Sunlight },
    { id: "state", title: "State and tone", render: State },
    { id: "behaviour", title: "Behaviour and accessibility", render: Behaviour },
    { id: "with-shadcn", title: "With shadcn", render: WithShadcn, isNew: true },
  ] },
  { group: "Reference", pages: [
    { id: "tokens", title: "Tokens", render: Tokens },
    { id: "shared-props", title: "Shared props", render: SharedProps },
    { id: "palette", title: "Palette", render: Palette },
    { id: "glyphs", title: "Glyphs", render: Glyphs },
    { id: "glossary", title: "Glossary", render: Glossary },
  ] },
  { group: "Components", first: overview, pages: parts, sets: SETS.map((set) => [set, parts.filter((p) => setOf(p.id) === set)]) },
  { group: "Blocks", pages: [
    { id: "keyboard", title: "Keyboard", render: KeyboardPage },
    { id: "keypad", title: "Keypad", render: KeypadPage },
    { id: "pad-bank", title: "Pad bank", render: PadBankPage },
    { id: "step-grid", title: "Step grid", render: StepGridPage, isNew: true },
  ] },
  { group: "Kits", pages: [
    { id: "in-4", title: "IN-4 Synth", render: SynthPage },
    { id: "in-1", title: "IN-1 Recorder", render: RecorderPage },
    { id: "in-2", title: "IN-2 Groovebox", render: GrooveboxPage, isNew: true },
    { id: "in-5", title: "IN-5 Rubber synth", render: RubberSynthPage, isNew: true },
  ] },
  { group: "Audio", pages: [
    { id: "basics", title: "Audio basics", label: "Basics", render: AudioBasics },
    { id: "engines", title: "Engines", render: Engines },
    { id: "midi", title: "MIDI", render: Midi },
    { id: "plugins-and-hardware", title: "Plugins and hardware", render: PluginsAndHardware },
  ] },
]
/** What a group lists, in order: its first page, then its pages. The parts are A to Z, as the sidebar lists them; their
    sets are kept for the Components overview and the Introduction, not for the sidebar. */
export const listed = (g: Group) => [...(g.first ? [g.first] : []), ...g.pages]
/** Every page in the order the sidebar lists it, so the links at the foot of each page step through the sidebar. */
export const PAGES = NAV.flatMap(listed)
/** Pages outside the sidebar: the Editor and Showcase, full width. */
export const FULL: Page[] = [
  { id: "editor", title: "Editor", render: EditorPage },
  { id: "showcase", title: "Showcase", render: ShowcasePage, image: { src: `/images/showcase/${SHOWCASE.entries[0].id}-share.jpg`, alt: `${SHOWCASE.entries[0].name}, ${SHOWCASE.entries[0].kind.toLowerCase()} built with SynthKit, seen from above.` } },
]
/** Every page with an address. */
export const ALL = [...PAGES, ...FULL]
/** Page ids that moved, so old links still land. */
export const MOVED: Record<string, string> = {
  plate: "case", "pocket-blank": "blank", pocket: "case", slide: "slide-switch", lab: "components", "contact-sheet": "components", shape: "tokens", corners: "tokens", app: "introduction", "app-controls": "introduction", "app-ui": "introduction", settings: "introduction", "in-an-app": "introduction",
  surface: "materials", "record-player-study": "record-player", "record-arm-study": "record-player", sticker: "print", rule: "print", nameplate: "print", colour: "state", lights: "state", motion: "behaviour", layers: "building", grid: "building", "first-instrument": "quick-start", synth: "in-4", recorder: "in-1", groovebox: "in-2", "rubber-synth": "in-5", sound: "basics",
}

/** Where each page lives. A group's pages sit in its folder, by id; a page with a place of its own is named in
    PLACE. `/` is the home page, and a folder on its own shows its group's first page. This is the one map from
    page id to path: links, search and the router all read it. */
const FOLDER: Record<string, string> = {
  "Get started": "/docs", Guides: "/docs/guides", Components: "/components", Blocks: "/components/blocks", Kits: "/kits", Audio: "/audio", Reference: "/docs/reference",
}
const PLACE: Record<string, string> = {
  components: "/components", basics: "/audio",
  editor: "/editor", showcase: "/showcase",
}
export const PATHS: Record<string, string> = Object.fromEntries([
  ...NAV.flatMap((g) => listed(g).map((p) => [p.id, PLACE[p.id] ?? `${FOLDER[g.group]}/${p.id}`])),
  ...FULL.map((p) => [p.id, PLACE[p.id]]),
])
/** A folder on its own, such as /docs/guides, opens the first page of its group. */
const FOLDER_PAGE: Record<string, string> = Object.fromEntries(NAV.map((g) => [FOLDER[g.group], listed(g)[0].id]))
/** Every path the router shows a page for. The build writes them to Netlify's _redirects (vite.config.ts), so any
    other path is served as a 404. */
export const ROUTES = [...new Set(["/", ...Object.values(PATHS), ...Object.keys(FOLDER_PAGE)])]

/** The header's sections. Each opens the first page of its group; the first four share the sidebar. A page belongs
    to the section that lists its group. */
export const SECTIONS: { name: string; to: string; groups?: string[]; soon?: boolean }[] = [
  { name: "Components", to: "components", groups: ["Components", "Blocks"] },
  { name: "Kits", to: "in-4", groups: ["Kits"] },
  { name: "Audio", to: "basics", groups: ["Audio"] },
  { name: "Docs", to: "introduction", groups: ["Get started", "Guides", "Reference"] },
  { name: "Editor", to: "editor", soon: true },
  { name: "Showcase", to: "showcase" },
]
/** The header section a page is in, or undefined (the 404). */
export function sectionOf(id: string) {
  const g = NAV.find((g) => listed(g).some((p) => p.id === id))?.group
  return SECTIONS.find((s) => (g ? s.groups?.includes(g) : s.to === id))
}

/** The address of a page, and of a section on it: `href("dial", "usage")` is `/components/dial#usage`. */
export function href(id: string, section?: string) {
  const path = PATHS[id]
  if (!path) throw new Error(`no page "${id}"`)
  return section ? `${path}#${section}` : path
}

/** The home page. It has an address, `/`, but it is not a docs page: it is in no list, and App renders it itself. */
export const HOME = "home"
/** The page at a path, or undefined for a path that isn't a page. */
export function pageAt(pathname: string): string | undefined {
  const p = pathname.replace(/\/+$/, "") || "/"
  if (p === "/") return HOME
  return Object.keys(PATHS).find((id) => PATHS[id] === p) ?? FOLDER_PAGE[p]
}

/** Go to a page without reloading: the router (App.tsx) hears the popstate and renders it. */
export function navigate(to: string) {
  history.pushState(null, "", to)
  dispatchEvent(new PopStateEvent("popstate"))
}
