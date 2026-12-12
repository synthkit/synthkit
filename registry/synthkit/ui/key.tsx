"use client"
/* Key and Toggle: the keycap. A round touch area on a rounded body that drops into a dark well.
   frame: a low rectangular cap set in a sharp black frame instead. rubber: a square of silicone, as on a Pad.
   Key is momentary (a button). Toggle is on/off: it springs back up like any key, and its pip stays lit while on (aria-pressed). */
import * as React from "react"
import { Toggle as TogglePrimitive } from "radix-ui"
import { caps as printCaps, cn, CAPTIONED, compose, usePart, usePress, useShortcut, useSpringVar, useControlled, useSurfaceUnder, shadeOf, capAttrs, warnPlain, warnOnce, type Reach, type PartProps, type Tone, type Color } from "@/lib/synthkit"

type KeyOwn = PartProps & {
  /** Prints text or an icon on the cap. One or two characters print large, and three or more at the smaller word
   *  size (legendSize sets it instead). An icon or other element prints large, and words in capitals are spaced a little wider. Pass two items,
   *  such as ["!", "1"], to print one over the other. A frame key prints every legend at the word size. A word wider
   *  than the cap ends in an ellipsis and warns. Screen readers read a text legend as the key's name, and a pair
   *  with a space between ("! 1"). Give an icon legend an aria-label. */
  legend?: React.ReactNode
  /** Adds a light. On a Key it flashes as the key acts, and on a Toggle it shows when it is on. Default: none on a
   *  Key, active on a Toggle. */
  tone?: Tone
  /** Sets a computer key that presses it from anywhere on the page, such as "R" or "Space". It prints in a corner of
   *  the cap. */
  shortcut?: string
  /** Gives it a low rectangular cap in a black frame. Default: false. */
  frame?: boolean
  /** Drops the bed, so the key sits straight on the case and takes its surface. A round key shows only its dome, and
   *  a frame key drops its frame. Default: false. */
  flush?: boolean
  /** Colours the cap you press, in any palette colour. On a round key it is a disc printed on the dome, ringed in
   *  the key's own colour. To colour a round key's whole dome, use color. On a sculpt, dish, flat, rubber or frame key,
   *  it colours the whole keycap. Default: the key's colour. */
  cap?: Color
  /** Sets the cap shape, as round, sculpt, dish, flat or rubber. round is a dome and sculpt a sculpted keyboard cap.
   *  dish has a finger dish, and flat is a square chiclet key that fills its cells. rubber is a square of matte
   *  silicone, drawn as a Pad is: it goes down half as far as other keys and lands with a soft knock, and is matte
   *  unless you give it a material or finish. Default: round. */
  profile?: "round" | "sculpt" | "dish" | "flat" | "rubber"
  /** Sets the indicator's form, when it has one (tone). pip is a small light on the cap. window is a strip across the
   *  top of the cap. cap lights the whole cap from under it: evenly on a flat key, brightest over the middle on
   *  rubber. ring keeps the cap unlit and lights round its edge. legend lights the legend itself, as printed in a
   *  clear ink with the light behind it: frosted when off, so the key still reads, and in the tone when on; it needs a
   *  legend, and legendColor does nothing with it. window, cap, ring and legend are drawn on flat and rubber keys; on
   *  round, sculpt and dish they show as the pip. Default: pip. */
  indicator?: "pip" | "window" | "cap" | "ring" | "legend"
  /** Prints a short line on the case below the key, such as a second function. It takes the quarter cell under the
   *  key, or over it with captionAt, so leave that free. It prints on one line in small capitals, in the surface's
   *  ink, about four letters to a cell. A longer one ends in an ellipsis at the key's edge and warns. */
  caption?: string
  /** Extends the key's body past its cells by the cells given on each side, such as { right: 0.5 }. A round cap
   *  keeps its size and place, and a flat, sculpt, dish, rubber or frame keycap grows with the body. Its cells stay where
   *  they are, so leave the space it reaches into free. Default: none. */
  reach?: Reach
  /** Sets where the caption prints, in the quarter cell under the key or over it. Default: bottom. */
  captionAt?: "bottom" | "top"
  /** Colours the legend, in any palette colour, such as for a coloured second function. Default: the cap's own ink. */
  legendColor?: Color
  /** Sets where the legend sits, as center, top or corner (top left). Default: top for sculpt, corner for flat and
   *  rubber, center for the others. */
  legendAt?: "center" | "top" | "corner"
  /** Sets a text legend's size, as large or word, such as word for a short legend in a row of word keys, so "FX"
   *  matches "SEL". With word, a two-item legend prints both lines at the word size, in full ink. Default: large for
   *  one or two characters, word for three or more; a two-item legend prints smaller, its top line a little dimmer. */
  legendSize?: "large" | "word"
}
type KeyHeld = {
  /** Runs with true as the key goes down and false as it comes back up. Use it for anything that lasts while it's
   *  held, such as a note. */
  onPressedChange?: (pressed: boolean) => void
  /** Keeps the light on in its tone, for state held elsewhere, such as a note still sounding. The key still springs
   *  back. Default: false. */
  lit?: boolean
}

/** The four reach distances as CSS variables, in cells. */
/** A rubber key's feel and finish, as a Pad's: matte unless given a material or finish, the Pad's knock for its sound,
    and (in key.css) half the travel. An indicator other than the pip is drawn on flat and
    rubber keys only; elsewhere it shows as the pip. */
const rubberOf = (profile: KeyOwn["profile"], ask: KeyOwn["indicator"], material: PartProps["material"], finish: PartProps["finish"], legend: React.ReactNode, legendColor: KeyOwn["legendColor"], name: string) => {
  const rubber = profile === "rubber"
  /* a lit legend is the legend: with none, the key shows the pip; and its colour is its light, so legendColor is dropped */
  const bare = legend == null || legend === "" || legend === false
  if (ask === "legend" && bare) warnOnce(`a ${name} with indicator="legend" has no legend to light, so it shows the pip. Give it a legend, or another indicator.`)
  if (ask === "legend" && !bare && legendColor) warnOnce(`a ${name} with indicator="legend" lights its legend in its tone, so legendColor does nothing. Leave it out.`)
  const indicator = ask === "legend" && bare ? "pip" : ask
  return {
    finish: rubber ? finish ?? (material ? undefined : "matte") : finish,
    sound: rubber ? (["padDown", "padUp"] as ["padDown", "padUp"]) : undefined,
    shown: (rubber || profile === "flat") && indicator && indicator !== "pip" ? indicator : undefined,
  }
}
const reachStyle = (r?: Reach) => (r ? { "--_rl": r.left ?? 0, "--_rr": r.right ?? 0, "--_rt": r.top ?? 0, "--_rb": r.bottom ?? 0 } as React.CSSProperties : {})
/** A key's name from its legend: text as it is, and a pair of text items with a space between, so ["!", "1"] reads
    "! 1" rather than run together. Anything else (an icon) needs aria-label. */
const nameOf = (l: React.ReactNode) =>
  typeof l === "string" || typeof l === "number" ? String(l)
  : Array.isArray(l) && l.length === 2 && l.every((x) => typeof x === "string" || typeof x === "number") ? l.join(" ")
  : undefined
const glyph = (s: string) => ({ Enter: "↵", Space: "␣", " ": "␣" } as Record<string, string>)[s] || s

/** Internal, not part of Key's API: a rubber Keybed with indicator="bar" sets it, and each key in it then draws its
    indicator as the bar instead of the pip. A Key's own indicator prop never draws one. */
export const KeybedBar = React.createContext(false)

/** Whether a text legend prints at the smaller word size: three characters or more. */
export const isWord = (l: React.ReactNode) => typeof l === "string" && [...l].length > 2

/** The keycap face: skirt, round touch area, pip, legend, shortcut glyph. Shared by Key, Toggle and Segmented. */
export function KeyFace({ legend, tone, lit, shortcut, insert, word, indicator }: { legend?: React.ReactNode; tone?: Tone; lit?: boolean; shortcut?: string; insert?: boolean; word?: boolean; indicator?: "window" | "cap" | "ring" | "legend" | "bar" }) {
  const two = Array.isArray(legend) && legend.length === 2
  /* one or two characters print large, so "12" or "Fx" stays the size of "1"; three or more print at the word size.
     A row of keys (Segmented) passes word for all its keys, so a row's legends always match. */
  const long = typeof legend === "string" && (word ?? isWord(legend))
  /* all-caps words (ESC, SHIFT) are tracked open, as printed keycaps are */
  const caps = long && /[A-Z]/.test(legend as string) && legend === (legend as string).toUpperCase()
  /* a pair takes the word size only when asked (legendSize="word"), and then prints as two word legends: both lines
     in full ink, tracked open when both are in capitals, so PLAY over STOP matches HOME beside it */
  const pairWord = two && word === true
  const pairCaps = pairWord && (legend as React.ReactNode[]).every((x) => typeof x === "string" && /[A-Z]/.test(x) && x === x.toUpperCase())
  const legendEl = two
          ? <span className="sk-legend" data-two="" data-long={pairWord ? "" : undefined} data-caps={pairCaps ? "" : undefined}><span>{(legend as React.ReactNode[])[0]}</span><span>{(legend as React.ReactNode[])[1]}</span></span>
          : <span className="sk-legend" data-long={long ? "" : undefined} data-caps={caps ? "" : undefined}>{printCaps(legend)}</span>
  return (
    <>
      <span className="sk-capbox">
      <span className="sk-skirt" />
      <span className="sk-face">
        {tone && !indicator && <span className="sk-pip" data-tone={tone} data-on={lit ? "" : undefined} />}
        {tone && indicator === "window" && <span className="sk-pip sk-window" data-tone={tone} data-on={lit ? "" : undefined} />}
        {tone && indicator === "bar" && <span className="sk-pip sk-bar" data-tone={tone} data-on={lit ? "" : undefined} />}
        {insert ? <span className="sk-insert">{legendEl}</span> : legendEl}
      </span>
      </span>
      {shortcut && <span className="sk-sc" aria-hidden="true">{glyph(shortcut)}</span>}
    </>
  )
}

/** A caption printed on the surface under the key, in that surface's ink: the case, or the bed in a Pocket. A key in a
    Pocket that ends at the key prints its caption past the pocket's edge, on the case, so it takes the case's ink. */
function KeyCaption({ id, text }: { id: string; text: string }) {
  const inside = useSurfaceUnder()
  const ref = React.useRef<HTMLSpanElement>(null)
  const [past, setPast] = React.useState(false)
  React.useLayoutEffect(() => {
    const el = ref.current, pocket = el?.closest(".sk-pocket")
    if (!el || !pocket || !inside?.outside) return setPast(false)
    const c = el.getBoundingClientRect(), p = pocket.getBoundingClientRect()
    const mid = (c.top + c.bottom) / 2
    setPast(mid < p.top || mid > p.bottom)
  }, [inside, text])
  const under = past && inside?.outside ? inside.outside : inside
  return (
    <span ref={ref} id={id} className={cn("sk-caption", under && "sk")} data-finish={under?.finish} data-color={under?.color} data-shade={under ? shadeOf(under.color) : undefined}>
      {printCaps(text)}
    </span>
  )
}

export type KeyProps = KeyOwn & KeyHeld & Omit<React.ComponentProps<"button">, "children"> & {
  /** Runs when the key acts, as it goes down. With touch it runs on release, so a scroll that starts on a key
   *  doesn't press it. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>
}

export function Key({ legend, tone, shortcut, frame, flush, cap, caption, reach, captionAt = "bottom", legendColor, profile, indicator = "pip", legendAt, legendSize, onPressedChange, lit, material, finish, color, span, at, silent, className, style, ...props }: KeyProps) {
  /* a round key's cap is its dome; on the other shapes the cap is the whole keycap, so it takes the key's colour */
  const dome = !frame && (!profile || profile === "round")
  const capped = capAttrs(dome ? cap : undefined, "body")
  const rub = rubberOf(profile, indicator, material, finish, legend, legendColor, "Key")
  const bar = React.useContext(KeybedBar)
  const part = usePart({ material, finish: rub.finish, color: dome ? color : cap ?? color, span, at, silent }, "1x1", false, !!flush, { name: "Key", min: "0.5x0.5", tile: !frame })
  warnPlain(tone, part.color, "Key")
  const ref = React.useRef<HTMLButtonElement>(null)
  const capId = React.useId()
  const { down, press, release, handlers, early, fireNow } = usePress({ silent: part.silent, disabled: props.disabled, trigger: "down", sound: rub.sound })
  const [flash, setFlash] = React.useState(false)
  useShortcut(shortcut, ref, press, release, early ? fireNow : undefined)
  useSpringVar(ref, "--_p", down ? 1 : 0, { min: -0.08, max: 1 })
  const held = React.useRef(onPressedChange)
  held.current = onPressedChange
  const was = React.useRef(false)
  React.useEffect(() => { if (down !== was.current) { was.current = down; held.current?.(down) } }, [down])
  return (
    <div className={cn("sk sk-key", className)} {...part.attrs} data-wide={part.cols > part.rows ? "" : undefined} data-tall={part.rows > part.cols ? "" : undefined} data-frame={frame ? "" : undefined} data-flush={flush ? "" : undefined} data-small={part.cols < 1 || part.rows < 1 ? "" : undefined} data-profile={profile && profile !== "round" ? profile : undefined} data-indicator={bar && tone ? "bar" : rub.shown && tone ? rub.shown : undefined} data-tone={rub.shown ? tone : undefined} data-lit={rub.shown && tone && (flash || lit) ? "" : undefined} data-legend-at={legendAt} data-caption-at={caption && captionAt === "top" ? "top" : undefined} data-reach={reach ? "" : undefined} data-legend-color={legendColor ? "" : undefined} data-cap={cap && dome ? "colour" : undefined} style={{ ...part.style, ...capped.style, ...reachStyle(reach), ...(legendColor ? { "--_lc": `var(--sk-${legendColor})` } : {}), ...style } as React.CSSProperties}>
      <div className="sk-well">
        <button
          ref={ref}
          type="button"
          className="sk-body"
          aria-label={props["aria-label"] ?? nameOf(legend)}
          aria-keyshortcuts={shortcut}
          aria-describedby={caption ? capId : undefined}
          {...props}
          {...handlers}
          onPointerDown={compose(handlers.onPointerDown, props.onPointerDown)}
          onKeyDown={compose(handlers.onKeyDown, props.onKeyDown)}
          onKeyUp={compose(handlers.onKeyUp, props.onKeyUp)}
          onClick={compose<React.MouseEvent<HTMLButtonElement>>(() => { setFlash(true); setTimeout(() => setFlash(false), 140) }, props.onClick)}
        >
          <KeyFace legend={legend} word={legendSize ? legendSize === "word" : undefined} tone={tone} lit={(bar ? down : flash) || lit} shortcut={shortcut} insert={!!cap && dome} indicator={tone ? (bar ? "bar" : rub.shown) : undefined} />
        </button>
      </div>
      {caption && <KeyCaption id={capId} text={caption} />}
    </div>
  )
}

export type ToggleProps = KeyOwn & Omit<React.ComponentProps<typeof TogglePrimitive.Root>, "children"> & {
  /** Sets whether it is on, when you control it. */
  pressed?: boolean
  /** Sets whether it starts on, when it controls itself. Default: false. */
  defaultPressed?: boolean
  /** Runs when it turns on or off, with whether it is now on. */
  onPressedChange?: (pressed: boolean) => void
  /** Keeps the light on in its tone even while it is off, for state held elsewhere, such as the step a sequencer is
   *  playing. It is still on or off as before. Default: false. */
  lit?: boolean
}

export function Toggle({ legend, tone = "active", shortcut, frame, flush, cap, caption, reach, captionAt = "bottom", legendColor, profile, indicator = "pip", legendAt, legendSize, material, finish, color, span, at, silent, className, style, pressed, defaultPressed = false, onPressedChange, lit, ...props }: ToggleProps) {
  /* a round key's cap is its dome; on the other shapes the cap is the whole keycap, so it takes the key's colour */
  const dome = !frame && (!profile || profile === "round")
  const capped = capAttrs(dome ? cap : undefined, "body")
  const rub = rubberOf(profile, indicator, material, finish, legend, legendColor, "Toggle")
  const part = usePart({ material, finish: rub.finish, color: dome ? color : cap ?? color, span, at, silent }, "1x1", false, !!flush, { name: "Toggle", min: "0.5x0.5", tile: !frame })
  warnPlain(tone, part.color, "Toggle")
  const ref = React.useRef<HTMLButtonElement>(null)
  const capId = React.useId()
  const [on, setOn] = useControlled(pressed, defaultPressed, onPressedChange)
  const { down, press, release, handlers, early, fireNow } = usePress({ silent: part.silent, disabled: props.disabled, trigger: "down", sound: rub.sound })
  useShortcut(shortcut, ref, press, release, early ? fireNow : undefined)
  useSpringVar(ref, "--_p", down ? 1 : 0, { min: -0.08, max: 1 })
  return (
    <div className={cn("sk sk-key", className)} {...part.attrs} data-wide={part.cols > part.rows ? "" : undefined} data-tall={part.rows > part.cols ? "" : undefined} data-frame={frame ? "" : undefined} data-flush={flush ? "" : undefined} data-small={part.cols < 1 || part.rows < 1 ? "" : undefined} data-profile={profile && profile !== "round" ? profile : undefined} data-indicator={rub.shown && tone ? rub.shown : undefined} data-tone={rub.shown ? tone : undefined} data-lit={rub.shown && tone && (on || lit) ? "" : undefined} data-legend-at={legendAt} data-caption-at={caption && captionAt === "top" ? "top" : undefined} data-reach={reach ? "" : undefined} data-legend-color={legendColor ? "" : undefined} data-cap={cap && dome ? "colour" : undefined} style={{ ...part.style, ...capped.style, ...reachStyle(reach), ...(legendColor ? { "--_lc": `var(--sk-${legendColor})` } : {}), ...style } as React.CSSProperties}>
      <div className="sk-well">
        <TogglePrimitive.Root
          ref={ref}
          className="sk-body"
          pressed={on}
          onPressedChange={setOn}
          aria-label={props["aria-label"] ?? nameOf(legend)}
          aria-keyshortcuts={shortcut}
          aria-describedby={caption ? capId : undefined}
          {...props}
          {...handlers}
        >
          <KeyFace legend={legend} word={legendSize ? legendSize === "word" : undefined} tone={tone} lit={on || lit} shortcut={shortcut} insert={!!cap && dome} indicator={tone ? rub.shown : undefined} />
        </TogglePrimitive.Root>
      </div>
      {caption && <KeyCaption id={capId} text={caption} />}
    </div>
  )
}
CAPTIONED.add(Key)
CAPTIONED.add(Toggle)
