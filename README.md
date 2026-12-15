# SynthKit

Hardware-grade synth controls for the web. Keys, knobs, faders, pads and displays that look, move and sound like real gear, for people building synths, drum machines, samplers and other music machines in the browser.

SynthKit is a [shadcn](https://ui.shadcn.com) registry for React, built on Radix and Tailwind 4. The docs are at [synthkit.dev](https://synthkit.dev).

## Use it

The quickest way in is your coding agent. Give it this prompt, with what you want to build after it:

```
Read https://synthkit.dev/llms-full.txt and follow its install steps. Then build this with SynthKit parts, make it play, and fix any SynthKit warnings in the console:
```

By hand, in a React project with Tailwind 4 and shadcn, add the registry to `components.json`:

```json
{
  "registries": {
    "@synthkit": "https://synthkit.dev/r/{name}.json"
  }
}
```

Then add parts:

```bash
npx shadcn@latest add @synthkit/key @synthkit/dial
```

The command copies the parts into `components/synthkit/`, installs [`@synthkit/styles`](https://www.npmjs.com/package/@synthkit/styles) from npm, and adds the stylesheet and font imports to your global CSS. There is nothing to add by hand. [Installation](https://synthkit.dev/docs/installation) has every step.

## Run the docs locally

```bash
npm install
npm run dev                    # the docs site, using the registry source directly
npm run build                  # the docs site to dist/
npx shadcn build -o dist/r     # the registry JSON to dist/r/
```

## What's where

```
registry.json                            the registry items: the foundation, the parts and sounds
registry/synthkit/styles/synthkit.css    the base theme: tokens (--sk-*), finishes, colours, shared anatomy
registry/synthkit/styles/synthkit/*.css  one stylesheet per part
registry/synthkit/lib/                   <SynthKit>, the grid, press and springs, and the sounds
registry/synthkit/ui/                    one file per part
packages/styles/                         @synthkit/styles on npm: the stylesheets and fonts, built by scripts/styles-package.mjs
src/                                     the docs site
```

## Licence

MIT. See [LICENSE](LICENSE). The SynthKit name and logo are not part of the licence.
