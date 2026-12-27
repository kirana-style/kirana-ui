---
title: Colours and theming
description: The base colour, the theme and the chart colours, and the tokens every component reads.
section: design
order: 2
keywords: [theme, colours, base colour, chart colours, tokens, css variables]
---

# Colours and theming

Three axes choose the colours, as on shadcn/ui's site:

- **Base colour**, the greys: Neutral, Stone, Zinc, Mauve, Olive, Mist or Taupe. It sets the background, the text, the borders and every muted surface.
- **Theme**, the accent: the base colour's own, or a hue (Amber, Blue, Cyan,
  Emerald, Fuchsia, Green, Indigo, Lime, Orange, Pink, Purple, Red, Rose, Sky,
  Teal, Violet or Yellow). It sets the primary colour and the ring.
- **Chart colours**, the five series colours, from the same list.

A theme of another base colour falls back to the base colour's own, as shadcn/ui's
customizer does.

## The tokens

Every colour is a token with shadcn/ui's name, `theme.primary` where shadcn/ui
writes `var(--primary)`, and each one is a `light-dark()` pair, so the same value
serves both modes:

```ts
import { css } from "@kirana-style/core"

import { theme } from "@/lib/kirana/tokens"

export const notice = css({
  backgroundColor: theme.muted,
  color: theme.mutedForeground,
  borderColor: theme.border,
})
```

The tokens are custom properties. The design system declares them with the
default design and reassigns them on `<html>` for the one you chose, so a
component never knows which colours are on. Translucent shades, shadcn/ui's
`bg-primary/80`, are tokens too (`alpha.primary80`), mixed with `color-mix()` from
the same variables.

## A theme on part of the page

Popups (a select's list, a menu, a dialog, a tooltip) are drawn at the end of `<body>`, so
they read the theme, the direction and the colour scheme set on `<html>`, which
`kirana-style ui init` puts there. A theme, a `dir` or a `color-scheme` set on one section of the
page does not reach the popups its components open. Set them on `<html>` when you can. When a
section must differ, draw its popups inside it:

- **Kirana Primitives:** wrap the section in `PortalProvider` from `@kirana-ui/react` (and each
  framework's adapter), its `container` the section's element: every popup inside it, and the
  popups those open, is drawn there.
- **The other bases:** their popups follow `<html>`; give the section's theme to the page.

Inside the section, the shades mixed from a token the theme overrides follow it: a themed
button's hover (`alpha.primary80`) is mixed from the section's `primary`, not the page's. Kirana
declares those tokens again on the element the theme is applied to, so a theme states only the
colours it changes.

## In your project

A project has its own design's colours only. Each colour axis is one file in
`lib/kirana/` (`base-colors.ts`, `themes.ts`, `chart-colors.ts`): the colours of the
one value its preset chose, and the rules that put them on `<html>`. The default,
Neutral, is the tokens' own values (`lib/kirana/neutral.ts`).
`kirana-style ui preset` replaces them with the new design's, so the stylesheet
carries only the colours the design uses.

To let your readers switch between Kirana UI's designs, a picker of your own that
sets the attributes on `<html>` (`data-base-color`, `data-theme`,
`data-chart-color`, `data-style` …), keep every design installed:

<!-- ::install run="@kirana-style/registry init --preset k17w5DhWVc --all-designs" -->

It records `ui.allDesigns` in `kirana.config.ts`: every style's modules and every
colour stay as written, and the stylesheet carries them all.

### Your theme

Colours, fonts, a text size or corners of your own go in `lib/brand.ts`, which
every template starts with. It is the project's file, not an installed one: `ui add`,
`ui update` and `ui preset` never write it, so a change there never conflicts
with the next component you add. The files in `lib/kirana/` are the registry's,
and it rewrites them.

```ts title="lib/brand.ts"
import { defineTheme } from "@kirana-style/core"

import { font, radiusBase, theme } from "@/lib/kirana/tokens"

const colours = defineTheme(theme, {
  primary: { light: "oklch(0.55 0.2 260)", dark: "oklch(0.72 0.15 260)" },
  primaryForeground: "oklch(0.985 0 0)",
})

const fonts = defineTheme(font, {
  sans: '"Source Sans 3 Variable", sans-serif',
  heading: '"Source Sans 3 Variable", sans-serif',
  scale: "1.0625",
})

const corners = defineTheme(radiusBase, { value: "0.75rem" })

export const brand = [colours, fonts, corners]
```

Each is a Kirana theme of the design system's tokens: give a token a value to
change it, a colour as a light and dark pair. The shades mixed from a colour,
the corners derived from the radius and the text sizes multiplied by `scale`
([Fonts](/docs/design-system/fonts#text-size)) follow it. Give `heading` with
`sans`: headings take the design's family from `<html>` otherwise. A family of
your own needs its font loaded too.

The template puts `brand` on `<body>`, not `<html>`. The design your preset chose
sets its values on `<html>`, by rules that outrank a theme on that same element,
so a theme there would hold only where the design keeps the tokens' own values.
On `<body>` it holds for the whole page, and for the popups drawn at the end of
it. `<html>`'s styles draw the body's background, text and font from the tokens
as they are there.

A project that did not start from a template adds the file and gives `<body>`
the theme: `<body sx={brand}>` in a document written in JSX, or
`document.body.className = props(...brand).className ?? ""` in the entry of an
app whose `<body>` is static HTML.
