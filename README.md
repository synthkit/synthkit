# SynthKit

Hardware-grade synth controls for the web. Keys, knobs, faders, pads and screens that look, move and sound like real gear, for people building synths, drum machines, samplers and other music machines in the browser.

SynthKit is a [shadcn](https://ui.shadcn.com) registry for React, built on Radix and Tailwind 4. The docs, with every part and four finished instruments, are at [synthkit.dev](https://synthkit.dev).

## Use it

Add the registry to `components.json`:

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

[Installation](https://synthkit.dev/docs/installation) covers the stylesheets and fonts.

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
src/                                     the docs site
```

## Licence

MIT. See [LICENSE](LICENSE). The SynthKit name and logo are not part of the licence.
