---
title: Writing a style
description: Change an installed component's look in its style module, or write one style's values beside the others.
section: kirana
order: 3
keywords: [style module, customize, override, css, variants, recipe]
---

# Writing a style

An installed component is yours: its look is in its style module, beside its
markup, and you change it there.

## Change a component

The module installed for your style holds only that style's values:

```ts
// components/ui/separator.styles.ts, installed on Base UI
export const separator = css({
  // … display, border and margin resets
  flexShrink: 0,
  backgroundColor: theme.border,
  height: { '[data-orientation="horizontal"]': "1px" },
  width: {
    '[data-orientation="horizontal"]': "100%",
    '[data-orientation="vertical"]': "1px",
  },
})
```

Edit a value, add a property, or add a state:

```ts
export const separator = css({
  // …
  flexShrink: 0,
  backgroundColor: theme.input,
  height: { '[data-orientation="horizontal"]': "2px" },
  width: {
    '[data-orientation="horizontal"]': "100%",
    '[data-orientation="vertical"]': "2px",
  },
  marginBlock: space[2],
})
```

`kirana-style ui update` keeps what you changed, and `kirana-style ui diff` shows
it beside the registry's version.

## Change one use

A caller's `sx` is merged after the component's own, entry by entry:

```tsx
const wide = css({ width: "100%" })

<Button sx={wide}>Continue</Button>
```

A plain value replaces the value a component sets without a condition. The values
it sets under a condition (a state, an attribute, a breakpoint, the colour mode)
stay, and apply while their condition holds. What you write depends on what you
want:

| You want                                  | Write in `sx`                               |
| ----------------------------------------- | ------------------------------------------- |
| Your value, and the component's in states | `backgroundColor: x`                        |
| Your value in one of its states too       | `backgroundColor: { base: x, ":hover": y }` |
| Your value whatever its state             | `backgroundColor: { "*": null, base: x }`   |

`"*": null` drops every entry of the component's for that property before yours
apply. Which properties a part sets under a condition, and which conditions, is
listed on each component's page, part by part, under **Overriding styles**
([Button's](/docs/components/button#overriding-styles)), for your framework,
library and style.

Where a component sets a property only under conditions and you give it a plain
value, `kirana-style check` says so at your `sx`: Kirana's
[`conditional-entry-kept`](https://kirana.style/docs/tooling/diagnostics#conditional-entry-kept)
info names the property and the conditions your value does not reach.

## States

A component's state is an attribute its headless library writes: `data-checked` on a switch
that is on, `data-open` on a popup. `@kirana-style/states` gives every one a typed name, one
entry per library, and a new project has the package installed. In a style of your own, write a
state by that name:

```ts
import { css } from "@kirana-style/core"
import { Switch } from "@kirana-style/states/kirana-ui"

const row = css({
  opacity: { base: 0.6, [Switch.Root.checked]: 1 },
})
```

| Your base         | Import from                          |
| ----------------- | ------------------------------------ |
| Kirana Primitives | `@kirana-style/states/kirana-ui`     |
| Base UI           | `@kirana-style/states/base-ui`       |
| React Aria        | `@kirana-style/states/react-aria`    |
| Ark UI            | `@kirana-style/states/ark-ui`        |
| Reka UI           | `@kirana-style/states/reka-ui`       |
| Bits UI           | `@kirana-style/states/bits-ui`       |
| UI SDK            | `@kirana-style/states/ui-sdk`        |
| NG Primitives     | `@kirana-style/states/ng-primitives` |

`Switch.Root.checked` is the string `"[data-checked]"`, so nothing is added at runtime. What
the name adds is that a mistake is caught. The same misspelling, written both ways:

| Written as                                 | `kirana-style check` | Type check | Lint   |
| ------------------------------------------ | -------------------- | ---------- | ------ |
| `[Switch.Root.chekced]` (a typed key)      | error                | error      | error  |
| `"[data-chekced]"` (a hand-written string) | passes               | passes     | passes |

The string passes every check and never applies. Each entry also tells the compiler which
states never hold together (checked and unchecked), which the project's `kirana.config.ts`
already reads.

The registry's own style modules are written with these names. When a component is installed
for your design, the installer writes each style out for your one base and one design, so the
installed `*.styles.ts` holds its states as strings and its lengths as values; its text sizes
stay on the type scale (`fontSize.sm`), which your theme rescales. Leave those as they are; in
what you write, use the names and the scales.

## Find the line behind a rule

A compiled class name does not say where it came from. Turn on the stylesheet's source map while
you develop, and the browser's Styles pane names the file and line that wrote each rule, such as
`color` in `button.styles.ts`, and opens it on a click. On Vite:

```ts title="vite.config.ts"
export default defineConfig({
  dev: { sourcemap: { css: true } },
})
```

The other bundlers are in Kirana's [debugging guide](https://kirana.style/docs/tooling/debugging).
To ask which of several values wins at a line, use
`npx kirana-style trace src/card.tsx:24 padding`.

## A module for every style

The registry's modules hold all eight styles at once: Nova's value as the base of
each property, and another style's under its condition, only where it differs.

```ts
// card.styles.ts in the registry: the card's spacing, in every style
const { vega, maia, luma, rhea, sera } = axes.style

[cardCtx.spacing]: {
  base: space[4],
  [vega]: space[6],
  [maia]: space[6],
  [luma]: space[6],
  [rhea]: space[5],
  [sera]: space[8],
},
```

Mira and Lyra keep Nova's.

Where Nova's value has a state and another style's differs, the other style
restates it under its own condition, since a state outranks the style's read. When
you install, the module is flattened to your style and these conditions are gone.
