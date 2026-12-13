import * as React from "react"
const Introduction = () => import("@docs/pages/introduction").then((m) => m.Introduction as React.ComponentType)
const AudioBasics = () => import("@docs/pages/audio-basics").then((m) => m.AudioBasics as React.ComponentType)
const Engines = () => import("@docs/pages/engines").then((m) => m.Engines as React.ComponentType)
const Midi = () => import("@docs/pages/midi").then((m) => m.Midi as React.ComponentType)
const PluginsAndHardware = () => import("@docs/pages/plugins-and-hardware").then((m) => m.PluginsAndHardware as React.ComponentType)
const Installation = () => import("@docs/pages/installation").then((m) => m.Installation as React.ComponentType)
const QuickStart = () => import("@docs/pages/quick-start").then((m) => m.QuickStart as React.ComponentType)
const Materials = () => import("@docs/pages/materials").then((m) => m.Materials as React.ComponentType)
const Building = () => import("@docs/pages/building").then((m) => m.Building as React.ComponentType)
const Sunlight = () => import("@docs/pages/sun").then((m) => m.Sunlight as React.ComponentType)
const Behaviour = () => import("@docs/pages/behaviour").then((m) => m.Behaviour as React.ComponentType)
const State = () => import("@docs/pages/state").then((m) => m.State as React.ComponentType)
const KeyPage = () => import("@docs/pages/key").then((m) => m.KeyPage as React.ComponentType)
const TogglePage = () => import("@docs/pages/toggle").then((m) => m.TogglePage as React.ComponentType)
const SegmentedPage = () => import("@docs/pages/segmented").then((m) => m.SegmentedPage as React.ComponentType)
const KeybedPage = () => import("@docs/pages/keybed").then((m) => m.KeybedPage as React.ComponentType)
const ButtonPage = () => import("@docs/pages/button").then((m) => m.ButtonPage as React.ComponentType)
const DialPage = () => import("@docs/pages/dial").then((m) => m.DialPage as React.ComponentType)
const EncoderPage = () => import("@docs/pages/encoder").then((m) => m.EncoderPage as React.ComponentType)
const RecordPlayerPage = () => import("@docs/pages/record-player").then((m) => m.RecordPlayerPage as React.ComponentType)
const DiscPlayerPage = () => import("@docs/pages/disc-player").then((m) => m.DiscPlayerPage as React.ComponentType)
const SelectorPage = () => import("@docs/pages/selector").then((m) => m.SelectorPage as React.ComponentType)
const RollerPage = () => import("@docs/pages/roller").then((m) => m.RollerPage as React.ComponentType)
const WheelPage = () => import("@docs/pages/wheel").then((m) => m.WheelPage as React.ComponentType)
const RibbonPage = () => import("@docs/pages/ribbon").then((m) => m.RibbonPage as React.ComponentType)
const StickPage = () => import("@docs/pages/stick").then((m) => m.StickPage as React.ComponentType)
const FaderPage = () => import("@docs/pages/fader").then((m) => m.FaderPage as React.ComponentType)
const SlideSwitchPage = () => import("@docs/pages/slide-switch").then((m) => m.SlideSwitchPage as React.ComponentType)
const SwitchPage = () => import("@docs/pages/switch").then((m) => m.SwitchPage as React.ComponentType)
const DisplayPage = () => import("@docs/pages/display").then((m) => m.DisplayPage as React.ComponentType)
const MeterPage = () => import("@docs/pages/meter").then((m) => m.MeterPage as React.ComponentType)
const LampPage = () => import("@docs/pages/lamp").then((m) => m.LampPage as React.ComponentType)
const PadPage = () => import("@docs/pages/pad").then((m) => m.PadPage as React.ComponentType)
const JackPage = () => import("@docs/pages/jack").then((m) => m.JackPage as React.ComponentType)
const SlideRulePage = () => import("@docs/pages/slide-rule").then((m) => m.SlideRulePage as React.ComponentType)
const GaugePage = () => import("@docs/pages/gauge").then((m) => m.GaugePage as React.ComponentType)
const StagePage = () => import("@docs/pages/stage").then((m) => m.StagePage as React.ComponentType)
const CasePage = () => import("@docs/pages/case").then((m) => m.CasePage as React.ComponentType)
const BlankPage = () => import("@docs/pages/blank").then((m) => m.BlankPage as React.ComponentType)
const GrillePage = () => import("@docs/pages/grille").then((m) => m.GrillePage as React.ComponentType)
const ScrewPage = () => import("@docs/pages/screw").then((m) => m.ScrewPage as React.ComponentType)
const PrintPage = () => import("@docs/pages/print").then((m) => m.PrintPage as React.ComponentType)
const SynthPage = () => import("@docs/pages/synth").then((m) => m.SynthPage as React.ComponentType)
const KeyboardPage = () => import("@docs/pages/keyboard").then((m) => m.KeyboardPage as React.ComponentType)
const RecorderPage = () => import("@docs/pages/recorder").then((m) => m.RecorderPage as React.ComponentType)
const GrooveboxPage = () => import("@docs/pages/groovebox").then((m) => m.GrooveboxPage as React.ComponentType)
const RubberSynthPage = () => import("@docs/pages/rubber-synth").then((m) => m.RubberSynthPage as React.ComponentType)
const Tokens = () => import("@docs/pages/tokens").then((m) => m.Tokens as React.ComponentType)
const Glossary = () => import("@docs/pages/glossary").then((m) => m.Glossary as React.ComponentType)
const WithShadcn = () => import("@docs/pages/with-shadcn").then((m) => m.WithShadcn as React.ComponentType)
import SHOWCASE from "@docs/showcase.json"
const SharedProps = () => import("@docs/pages/shared-props").then((m) => m.SharedProps as React.ComponentType)
const Palette = () => import("@docs/pages/palette").then((m) => m.Palette as React.ComponentType)
const Glyphs = () => import("@docs/pages/glyphs").then((m) => m.Glyphs as React.ComponentType)
const KeypadPage = () => import("@docs/pages/keypad").then((m) => m.KeypadPage as React.ComponentType)
const PadBankPage = () => import("@docs/pages/pad-bank").then((m) => m.PadBankPage as React.ComponentType)
const StepGridPage = () => import("@docs/pages/step-grid").then((m) => m.StepGridPage as React.ComponentType)
const ComponentsOverview = () => import("@docs/pages/components").then((m) => m.ComponentsOverview as React.ComponentType)
const EditorPage = () => import("@docs/pages/editor").then((m) => m.EditorPage as React.ComponentType)
const ShowcasePage = () => import("@docs/pages/showcase").then((m) => m.ShowcasePage as React.ComponentType)
import { SETS, setOf } from "@docs/sets"

/* The one sidebar, in this order: getting started, guides named for what
   you're doing and reference (the Docs section), the components from A to Z after their overview, the blocks, the
   kits, and audio. */
export type Page = {
  id: string
  title: string
  /** Loads the page's component. Each page is its own file of code, fetched when it is first opened, so no page
      pays for the others. */
  load: () => Promise<React.ComponentType>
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
  { id: "blank", title: "Blank", load: BlankPage },
  { id: "button", title: "Button", load: ButtonPage },
  { id: "case", title: "Case", load: CasePage },
  { id: "dial", title: "Dial", load: DialPage },
  { id: "disc-player", title: "DiscPlayer", load: DiscPlayerPage },
  { id: "display", title: "Display", load: DisplayPage },
  { id: "encoder", title: "Encoder", load: EncoderPage },
  { id: "fader", title: "Fader", load: FaderPage },
  { id: "gauge", title: "Gauge", load: GaugePage, isNew: true },
  { id: "grille", title: "Grille", load: GrillePage },
  { id: "jack", title: "Jack", load: JackPage },
  { id: "key", title: "Key", load: KeyPage },
  { id: "keybed", title: "Keybed", load: KeybedPage },
  { id: "lamp", title: "Lamp", load: LampPage },
  { id: "meter", title: "Meter", load: MeterPage },
  { id: "pad", title: "Pad", load: PadPage },
  { id: "print", title: "Print", load: PrintPage },
  { id: "record-player", title: "RecordPlayer", load: RecordPlayerPage },
  { id: "ribbon", title: "Ribbon", load: RibbonPage },
  { id: "roller", title: "Roller", load: RollerPage },
  { id: "screw", title: "Screw", load: ScrewPage },
  { id: "segmented", title: "Segmented", load: SegmentedPage },
  { id: "selector", title: "Selector", load: SelectorPage },
  { id: "slide-rule", title: "SlideRule", load: SlideRulePage },
  { id: "slide-switch", title: "SlideSwitch", load: SlideSwitchPage },
  { id: "stage", title: "Stage", load: StagePage },
  { id: "stick", title: "Stick", load: StickPage },
  { id: "switch", title: "Switch", load: SwitchPage },
  { id: "toggle", title: "Toggle", load: TogglePage },
  { id: "wheel", title: "Wheel", load: WheelPage },
]
/** The Components overview, first in its group above the parts. */
const overview: Page = { id: "components", title: "Components", label: "Overview", load: ComponentsOverview }
export type Group = { group: string; pages: Page[]; sets?: [string, Page[]][]; first?: Page }
export const NAV: Group[] = [
  { group: "Get started", pages: [
    { id: "introduction", title: "Introduction", load: Introduction },
    { id: "installation", title: "Installation", load: Installation },
    { id: "quick-start", title: "Quick start", load: QuickStart },
  ] },
  { group: "Guides", pages: [
    { id: "building", title: "Building an instrument", load: Building },
    { id: "materials", title: "Materials and colour", load: Materials },
    { id: "sun", title: "Sunlight", load: Sunlight },
    { id: "state", title: "State and tone", load: State },
    { id: "behaviour", title: "Behaviour and accessibility", load: Behaviour },
    { id: "with-shadcn", title: "With shadcn", load: WithShadcn, isNew: true },
  ] },
  { group: "Reference", pages: [
    { id: "tokens", title: "Tokens", load: Tokens },
    { id: "shared-props", title: "Shared props", load: SharedProps },
    { id: "palette", title: "Palette", load: Palette },
    { id: "glyphs", title: "Glyphs", load: Glyphs },
    { id: "glossary", title: "Glossary", load: Glossary },
  ] },
  { group: "Components", first: overview, pages: parts, sets: SETS.map((set) => [set, parts.filter((p) => setOf(p.id) === set)]) },
  { group: "Blocks", pages: [
    { id: "keyboard", title: "Keyboard", load: KeyboardPage },
    { id: "keypad", title: "Keypad", load: KeypadPage },
    { id: "pad-bank", title: "Pad bank", load: PadBankPage },
    { id: "step-grid", title: "Step grid", load: StepGridPage, isNew: true },
  ] },
  { group: "Kits", pages: [
    { id: "in-4", title: "IN-4 Synth", load: SynthPage },
    { id: "in-1", title: "IN-1 Recorder", load: RecorderPage },
    { id: "in-2", title: "IN-2 Groovebox", load: GrooveboxPage, isNew: true },
    { id: "in-5", title: "IN-5 Rubber synth", load: RubberSynthPage, isNew: true },
  ] },
  { group: "Audio", pages: [
    { id: "basics", title: "Audio basics", label: "Basics", load: AudioBasics },
    { id: "engines", title: "Engines", load: Engines },
    { id: "midi", title: "MIDI", load: Midi },
    { id: "plugins-and-hardware", title: "Plugins and hardware", load: PluginsAndHardware },
  ] },
]
/** What a group lists, in order: its first page, then its pages. The parts are A to Z, as the sidebar lists them; their
    sets are kept for the Components overview and the Introduction, not for the sidebar. */
export const listed = (g: Group) => [...(g.first ? [g.first] : []), ...g.pages]
/** Every page in the order the sidebar lists it, so the links at the foot of each page step through the sidebar. */
export const PAGES = NAV.flatMap(listed)
/** Pages outside the sidebar: the Editor and Showcase, full width. */
export const FULL: Page[] = [
  { id: "editor", title: "Editor", load: EditorPage },
  { id: "showcase", title: "Showcase", load: ShowcasePage, image: { src: `/images/showcase/${SHOWCASE.entries[0].id}-share.jpg`, alt: `${SHOWCASE.entries[0].name}, ${SHOWCASE.entries[0].kind.toLowerCase()} built with SynthKit, seen from above.` } },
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
/** The tab title for a path: the page's own title, then the product. The home page is the product alone. */
export function titleAt(pathname: string) {
  const id = pageAt(pathname), page = ALL.find((p) => p.id === id)
  return id === HOME ? "SynthKit" : `${page ? page.title : "Page not found"} · SynthKit`
}
/* The title is set with the address, before the page's code arrives, so a page view counted at the move carries the
   new page's title and not the last one's. */
export function navigate(to: string) {
  history.pushState(null, "", to)
  document.title = titleAt(location.pathname)
  dispatchEvent(new PopStateEvent("popstate"))
}
