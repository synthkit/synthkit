/* The one prompt that sets SynthKit up with a coding agent. The home page and Installation both show it, so it is
   written here once. It points at llms-full.txt, whose install steps are built from registry.json (scripts/llms.mjs). */

/** The prompt, up to what to build, which the reader adds after it. */
export const SETUP = `Read https://synthkit.dev/llms-full.txt and follow its install steps. Then build this with SynthKit parts, make it play, and fix any SynthKit warnings in the console:

`
/** What to build, as the prompt shows it. */
export const SETUP_EXAMPLE = "A four-pad drum machine beside a one-octave bass synth, in a dark case."
