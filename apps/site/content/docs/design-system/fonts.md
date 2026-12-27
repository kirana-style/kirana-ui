---
title: Fonts
description: The body and heading fonts and the type scale, as tokens every component follows.
section: design
order: 3
keywords:
  [
    font,
    typography,
    heading font,
    font size,
    type scale,
    inter,
    geist,
    fontsource,
  ]
---

# Fonts

Two axes choose the type: the **font** for everything, and the **heading font**,
which inherits the font unless you choose another. Both take the same 26
families, sans, serif and mono: Inter, Noto Sans, Nunito Sans, Figtree, Roboto,
Raleway, DM Sans, Public Sans, Outfit, JetBrains Mono, Geist, Geist Mono, Lora,
Merriweather, Playfair Display, Noto Serif, Roboto Slab, Oxanium, Manrope, Space
Grotesk, Montserrat, IBM Plex Sans, Source Sans 3, Instrument Sans, EB Garamond
and Instrument Serif.

They are tokens, `font.sans` and `font.heading`, given each design's family under
its attributes on `<html>` like the colours, so a component's type follows the
design. `font.heading` reads `font.sans` unless the design names a heading font,
so a theme of `sans` ([your theme](/docs/design-system/theming#your-theme))
changes the headings too.

## Text size

Every size a component gives its text is a step of one type scale, `fontSize.xs`
to `fontSize["9xl"]`, with Tailwind's sizes: `fontSize.sm` is 0.875rem, and the
line height beside it, `lineHeight.sm`, is a ratio of it. Each step is a token
multiplied by one more, `font.scale`. It is 1, so every size is the design's own
and the components measure as shadcn/ui's do. A project's `<body>` takes
`fontSize.base`, the browser's 16px, for the text that sets no size of its own.

A family whose letters are short for their size reads smaller than Inter at the
same size. Give it a little more in your theme, `lib/brand.ts`, beside the family:

```ts title="lib/brand.ts"
const fonts = defineTheme(font, {
  sans: '"EB Garamond Variable", serif',
  scale: "1.125",
})
```

Every component's text grows by that ratio, its lines with it, and so does the
page's. Spacing, a control's height and its icons keep their sizes: only the text
reads the scale, so keep it near 1, or a small button's label fills its height.
The few sizes between the steps (Mira's 0.625rem badge, the calendar's 0.8rem
weekdays) are on the scale too, written `fontSizeOf("0.625rem")`. A section of the
page can have a scale of its own, assigned as a token:
`css({ [font.scale]: "0.9375" })`.

A chart's own labels, its axes and the values drawn on it, keep their sizes in
pixels: TanStack Charts takes a number and lays the chart out with it. Its tooltip
and legend are on the scale.

In a style of your own, take the sizes from the scale, `fontSize.sm` and
`fontSizeOf()` from `lib/kirana/scales`, and your text follows it too.

## The font's files

The design names the family; its files come from Fontsource, one package per
family. Each family is an item of the registry, `font-<name>`, which installs its
package and imports its stylesheet once, where your project imports Kirana's, after
it. For Inter, the default:

<!-- ::install exec="kirana-style ui add font-inter" -->

`kirana-style ui init` with a preset installs the families its font and heading
font name, and `kirana-style ui preset` the ones a new code names. A project that
loads Kirana's stylesheet through PostCSS (Next.js's `@kirana;`) is told to add the
import by hand:

```ts
// src/main.tsx, or your root layout
import "@fontsource-variable/inter"
```

A heading font of its own is a second item, `font-lora` and the like. Each
family's package is Fontsource's: `@fontsource-variable/<name>` where the family
is variable, `@fontsource/<name>` otherwise (Instrument Serif). The item
`/r/font-<name>.json` names it in its `font` field, with the family's stack as the
tokens write it.

## On this site

The customizer offers all 26 families. This site links Inter and Geist from the
start, and loads any other family the moment a design names it, or a picker
points at it, in the page and in every preview.
