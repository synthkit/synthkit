# @synthkit/styles

The stylesheets and typefaces of [SynthKit](https://synthkit.dev)'s parts. You don't install this yourself: adding a part with the shadcn command installs it and imports what that part needs into your global CSS.

```css
@import "@synthkit/styles/fonts.css";     /* Archivo, Azeret Mono, Major Mono Display and Doto */
@import "@synthkit/styles/synthkit.css";  /* the base theme: the --sk-* tokens, finishes and colours */
@import "@synthkit/styles/dial.css";      /* one stylesheet for each part */
```

To change how the parts look, set the `--sk-*` tokens in your own CSS: https://synthkit.dev/docs/reference/tokens

The stylesheets are under the MIT licence. The typefaces are under the SIL Open Font License (OFL.txt).
