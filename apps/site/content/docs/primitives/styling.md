---
title: Styling
description: A part is styled by its element, the state attributes it writes and its CSS variables, with plain CSS, Tailwind or Kirana.
section: primitives
order: 4
keywords:
  [
    styling,
    css,
    tailwind,
    kirana,
    data attributes,
    css variables,
    vocabulary,
    state,
  ]
---

# Styling

The primitives ship no CSS and inject no styles. The whole contract between a component and your
stylesheet is three things:

- **The element.** A part renders one element, and you give it a class. (A few draw none, such as
  a popover's root and every `Portal`; a component's page says which.) The part's own role, ARIA
  and state attributes win over yours; your handlers run first.
- **State attributes.** A boolean state is an attribute that is present or absent, never
  `="false"`: `[data-open]`, `[data-disabled]`, `[data-checked]`. A state with values carries one:
  `[data-side="top"]`, `[data-orientation="vertical"]`.
- **CSS variables.** Geometry a stylesheet cannot know is written on the part as custom
  properties: `--collapsible-panel-height`, `--anchor-width`, `--available-height`,
  `--transform-origin`.

The names are Base UI's where the two have the same state, so a style written for Base UI's
attributes holds for these parts.

## The same component, three ways

Nothing in the library knows which of these you use. Each reads the same attributes and the same
variables.

<!-- ::start:tabs -->

### CSS Modules

```css title="details.module.css"
.trigger[data-panel-open] {
  font-weight: 600;
}

.panel {
  overflow: hidden;
  height: var(--collapsible-panel-height);
  transition: height 200ms ease;
}

/* What it animates in from, and out to. */
.panel[data-starting-style],
.panel[data-ending-style] {
  height: 0;
}
```

```tsx title="details.tsx"
import { Collapsible } from "@kirana-ui/react/collapsible"

import styles from "./details.module.css"

export function Details() {
  return (
    <Collapsible.Root>
      <Collapsible.Trigger className={styles.trigger}>
        Details
      </Collapsible.Trigger>
      <Collapsible.Panel className={styles.panel}>
        <p>Panel content</p>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}
```

### Tailwind

```tsx title="details.tsx"
import { Collapsible } from "@kirana-ui/react/collapsible"

export function Details() {
  return (
    <Collapsible.Root>
      <Collapsible.Trigger className="data-panel-open:font-semibold">
        Details
      </Collapsible.Trigger>
      <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-starting-style:h-0 data-ending-style:h-0">
        <p>Panel content</p>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}
```

### Kirana

```tsx title="details.tsx"
import { css, props } from "@kirana-style/core"
import { Collapsible } from "@kirana-ui/react/collapsible"

const styles = {
  trigger: css({
    fontWeight: { base: "400", "[data-panel-open]": "600" },
  }),
  panel: css({
    overflow: "hidden",
    height: {
      base: "var(--collapsible-panel-height)",
      "[data-starting-style]": "0",
      "[data-ending-style]": "0",
    },
    transitionProperty: "height",
    transitionDuration: "200ms",
  }),
}

export function Details() {
  return (
    <Collapsible.Root>
      <Collapsible.Trigger {...props(styles.trigger)}>
        Details
      </Collapsible.Trigger>
      <Collapsible.Panel {...props(styles.panel)}>
        <p>Panel content</p>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}
```

<!-- ::end:tabs -->

- **CSS Modules, or any stylesheet**: an attribute selector for a state, `var()` for a variable.
- **Tailwind**: a data variant for a state (`data-panel-open:`), an arbitrary value for a variable
  (`h-(--collapsible-panel-height)`).
- **Kirana**: a state is a condition on a value, written as its attribute selector. The parts do
  not read `sx`, so a style reaches a part through `props()`.

## What the library leaves to your design

The library writes a style only where the length is the value itself (a progress bar's width, a
panel's share), and one more while a mouse drags a carousel: its viewport holds
`scroll-snap-type: none` until the view is at rest. A few layouts need a line or two from the design to work at all:

| Component                              | Your design gives                                                                                                                                                                                                                                                                                                        |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A popup with an `Arrow`                | `position: relative` on the popup, so the arrow is placed in it through its entrance and after                                                                                                                                                                                                                           |
| Resizable                              | `display: flex` on the group (`flex-direction: column` when vertical), `flex-shrink: 0` on a handle, a panel's `overflow`, and how a panel lays out what it holds (`display: grid` on one whose child fills it). A panel's share (`flex`, with its minimums) is written for you; a folded one has `data-collapsed`       |
| A group nested in a panel              | `min-width: 0` and `min-height: 0` on the inner group                                                                                                                                                                                                                                                                    |
| `Dialog.Viewport`                      | A fixed box over the page with `overflow: auto`, the popup inside it                                                                                                                                                                                                                                                     |
| `Avatar.Image` kept mounted            | Its look while `[data-loading]` and `[data-error]`: the library does not hide it                                                                                                                                                                                                                                         |
| Scroll Area                            | Where a scrollbar sits and how big its track is; the thumb's size and place are written for you                                                                                                                                                                                                                          |
| Tabs' or Segmented Control's indicator | `position: relative` on the list or the root it is measured in, `position: absolute` on the mark, placed from its variables, and `position: relative` on each tab or item, or the mark is painted over its text (below)                                                                                                  |
| Sortable List                          | Each item drawn where it says while one is dragged: `translate: var(--sortable-list-item-offset-x, 0) var(--sortable-list-item-offset-y, 0)`. `touch-action: none` on what is dragged (the `Handle`, where there is one), or a finger scrolls the page. Its `Status` out of sight but in the page, never `display: none` |
| A navigation menu's content            | A width or a `max-width`: a content with no width of its own is measured at its widest (`max-content`) for `--popup-width`, so long text in it is one line                                                                                                                                                               |

An avatar's root says how its picture is doing, to style the whole of it:
`[data-image-loading-status="loaded"]`, `"loading"`, `"error"` or `"idle"`.

## A value drawn by your design

A progress bar's indicator has its width written for you. For anything else drawn from the value
(a ring, a gauge, a label that follows the bar), the root of a Progress writes `--progress-value`
and the root of a Meter `--meter-value`: the value's share of the range, a number from 0 at `min`
to 1 at `max`, which every part inherits. `--progress-value` is absent while the value is not
known (`null`).

```css
/* A ring: an SVG circle measured as 100 (pathLength="100"), its dashes in px. */
.ring-arc {
  stroke-dasharray: 100px;
  stroke-dashoffset: calc((1 - var(--progress-value, 0)) * 100px);
}
```

## A mark that moves to what is chosen

Tabs and Segmented Control can draw a mark behind what is chosen: `Tabs.Indicator` in the list,
`SegmentedControl.Indicator` in the root. The library measures the chosen one and writes its
place and size on the mark; your design places the mark by them.

| Mark                         | Its variables                                                                | Measured from          |
| ---------------------------- | ---------------------------------------------------------------------------- | ---------------------- |
| `Tabs.Indicator`             | `--active-tab-left`, `-top`, `-width`, `-height` (and `-right`, `-bottom`)   | The list               |
| `SegmentedControl.Indicator` | `--checked-item-left`, `-top`, `-width`, `-height` (and `-right`, `-bottom`) | The root's padding box |

Give the box it is measured in `position: relative` and the mark `position: absolute`. A browser
paints what is placed so over the text beside it, so give each tab or item `position: relative`
too, and it is painted over the mark. Leave the mark's transition off while it has
`[data-activation-direction="none"]`, so it appears where it first lands rather than sliding in:

```css
.segmented,
.segmented-item {
  position: relative;
}

.segmented-indicator {
  position: absolute;
  left: var(--checked-item-left);
  top: var(--checked-item-top);
  width: var(--checked-item-width);
  height: var(--checked-item-height);
  transition-property: left, top, width, height;
  transition-duration: 200ms;
}

.segmented-indicator[data-activation-direction="none"] {
  transition: none;
}
```

With nothing chosen, and on a page a server drew until it is measured, a segmented control's
variables are unset, so a mark sized by them draws nothing. A segmented control is a radio group
(one value, submitted with its form when it has a `name`, and a Field's control): use it for a
few choices drawn as joined buttons, and Tabs where each choice shows a panel.

## A state with no ARIA attribute

Style a state by the attribute the library lists for it, not by an ARIA attribute you expect.
Password Input's toggle is a plain button named "Show password" or "Hide password", with no
`aria-pressed`: whether the password shows is its `[data-visible]`, also on the root, the input
and the indicator.

```css
.toggle[data-visible] {
  color: var(--ink);
}
```

## The contract as data

`@kirana-ui/vocabulary` publishes every part's states and variables, generated from the
definitions the core runs on, so it cannot drift from what the parts write.

```ts
import { Popover } from "@kirana-ui/vocabulary/keys"

Popover.Popup.open // "[data-open]"
Popover.Popup.side.top // '[data-side="top"]'
```

The same data is JSON (`@kirana-ui/vocabulary/vocabulary.json`): each part with its description,
its states with their selectors, the states that never hold together, its variables, and the
change callbacks it takes with the reasons each is told; and every reason, with what it means and
whether it is a dismissal. A tool that checks or generates styles reads that file. The library's
own tests fail on any `data-*` attribute or custom property a part writes that is not in it.
