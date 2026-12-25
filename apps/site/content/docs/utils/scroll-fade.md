---
title: Scroll Fade
description: Styles for adding a fade effect to the edges of a scroll container.
section: utils
order: 1
variants:
  [
    react/kirana,
    react/base,
    react/aria,
    react/uisdk,
    vue/kirana,
    vue/ark,
    vue/reka,
    vue/uisdk,
    svelte/kirana,
    svelte/ark,
    svelte/bits,
    svelte/uisdk,
    solid/kirana,
    solid/ark,
    solid/uisdk,
    angular/kirana,
    angular/ng,
    angular/uisdk,
  ]
keywords: [scroll fade, scroll, mask, fade, overflow, utility]
---

# Scroll Fade

<!-- ::preview item="scroll-fade-demo" height="370" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Installation

The scroll fade styles are one file, `scroll-fade.styles.ts`. The components that fade as they scroll, like [Code Block](/docs/components/code-block) and [Message Scroller](/docs/components/message-scroller), install it with them.

<!-- ::install exec="kirana-style ui add scroll-fade-styles" -->

## Usage

| Style                                             | Styles                                                                                     |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `scrollFade`                                      | A fade mask on the top and bottom edges; `animationTimeline: "scroll(self y)"`             |
| `scrollFadeY`                                     | The same as `scrollFade`.                                                                  |
| `scrollFadeX`                                     | A fade mask on the start and end edges; `animationTimeline: "scroll(self inline)"`         |
| `scrollFadeT`                                     | A fade mask on the top edge; `animationTimeline: "scroll(self y)"`                         |
| `scrollFadeB`                                     | A fade mask on the bottom edge; `animationTimeline: "scroll(self y)"`                      |
| `scrollFadeL`                                     | A fade mask on the left edge; `animationTimeline: "scroll(self x)"`                        |
| `scrollFadeR`                                     | A fade mask on the right edge; `animationTimeline: "scroll(self x)"`                       |
| `scrollFadeS`                                     | A fade mask on the start edge, mirrored in RTL; `animationTimeline: "scroll(self inline)"` |
| `scrollFadeE`                                     | A fade mask on the end edge, mirrored in RTL; `animationTimeline: "scroll(self inline)"`   |
| `scrollFadeNone`                                  | `maskImage: "none"`                                                                        |
| `scrollFadeCtx.size`                              | The fade's depth on every edge.                                                            |
| `scrollFadeCtx.topSize` … `scrollFadeCtx.endSize` | The fade's depth on one edge: `top`, `bottom`, `start` or `end`.                           |
| `scrollFadeCtx.reveal`                            | How far the container scrolls while a fade eases in, `6rem` by default.                    |

Add `scrollFade` or `scrollFadeY` to the scroll container, the element that has `overflowY: "auto"`. The styles are the same on every framework; only the markup that binds them differs.

<!-- ::start:tabs -->

### Kirana Primitives, Base UI, React Aria, UI SDK

```tsx showLineNumbers
import { scrollFade } from "@/components/ui/scroll-fade.styles"

const styles = {
  list: css({ height: space[72], overflowY: "auto" }),
}

<div sx={[scrollFade, styles.list]}>{/* ... */}</div>
```

### Vue · Kirana Primitives, Vue · Ark UI, Vue · Reka UI, Vue · UI SDK

```vue showLineNumbers
<script setup lang="ts">
import { scrollFade } from "@/components/ui/scroll-fade.styles"

const styles = {
  list: css({ height: space[72], overflowY: "auto" }),
}
</script>

<template>
  <div :sx="[scrollFade, styles.list]"><!-- ... --></div>
</template>
```

### Svelte · Kirana Primitives, Svelte · Ark UI, Svelte · Bits UI, Svelte · UI SDK

```svelte showLineNumbers
<script lang="ts">
  import { scrollFade } from "@/components/ui/scroll-fade.styles"

  const styles = {
    list: css({ height: space[72], overflowY: "auto" }),
  }
</script>

<div sx={[scrollFade, styles.list]}><!-- ... --></div>
```

### Solid · Kirana Primitives, Solid · Ark UI, Solid · UI SDK

```tsx showLineNumbers
import { scrollFade } from "@/components/ui/scroll-fade.styles"

const styles = {
  list: css({ height: space[72], overflowY: "auto" }),
}

<div sx={[scrollFade, styles.list]}>{/* ... */}</div>
```

### Angular · Kirana Primitives, Angular · NG Primitives, Angular · UI SDK

```ts showLineNumbers
import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"

import { scrollFade } from "@/components/ui/scroll-fade.styles"

const styles = {
  list: css({ height: space[72], overflowY: "auto" }),
}

@Component({
  selector: "app-list",
  imports: [SxDirective],
  template: `<div [sx]="[scrollFade, styles.list]"><!-- ... --></div>`,
})
export class List {
  protected readonly scrollFade = scrollFade
  protected readonly styles = styles
}
```

<!-- ::end:tabs -->

The fade is scroll-aware and tracks the scroll position:

- At rest, the top edge is crisp and the bottom edge fades to hint at more content.
- As you scroll, a fade appears at the top and both edges stay faded mid-scroll.
- At the end, the bottom edge sharpens to show you have reached the last item.

The fade is applied with `mask-image`, so it dissolves the content itself rather than overlaying a colour. The mask is a linear fade from transparent to black, so it adapts to any background without configuration. If your scroll area sits inside a card, put the background and border on a wrapper and `scrollFade` on the inner scroller, so the fade dissolves the content and not the card.

The fade eases in because each edge's depth is a registered token (`scrollFadeCtx.top` …, in `lib/kirana/context.ts`) that the scroll drives. Its sizes are tokens of the same group, set on the container, as the sections below show.

The [Code Block](/docs/components/code-block) and [Message Scroller](/docs/components/message-scroller) components use the scroll fade on their scrolling content.

## No Overflow, No Fade

If the content does not overflow, no fade is shown. You can apply `scrollFade` to any list without checking whether it scrolls.

<!-- ::preview item="scroll-fade-overflow" height="226" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Horizontal Scrolling

Use `scrollFadeX` on containers that scroll horizontally, the element that has `overflowX: "auto"`.

<!-- ::preview item="scroll-fade-horizontal" height="256" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

```tsx showLineNumbers
const styles = {
  row: css({ display: "flex", overflowX: "auto" }),
}

<div sx={[scrollFadeX, styles.row]}>{/* ... */}</div>
```

The horizontal fade is direction-aware. In RTL layouts, the crisp edge and the fade follow the reading direction with no extra styles needed. `scrollFadeCtx.size` and `scrollFadeNone` work the same for both axes.

## Edge Fades

Use the edge styles when only one edge should track the scroll position.

<!-- ::preview item="scroll-fade-edge" height="664" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

```tsx showLineNumbers
<div sx={[scrollFadeB, styles.list]}>{/* ... */}</div>
```

The edge styles are scroll-aware. Start edges fade in after you scroll away from the start, and end edges fade out when you reach the end. Use `scrollFadeT`, `scrollFadeB`, `scrollFadeL` and `scrollFadeR` for physical edges. Use `scrollFadeS` and `scrollFadeE` for logical inline edges that mirror in RTL.

## Fade Size

The fade depth defaults to `12%` of the container, capped at `2.5rem` so tall scrollers stay subtle. Set `scrollFadeCtx.size` to a fixed size on the spacing scale instead.

<!-- ::preview item="scroll-fade-size" height="548" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

```tsx showLineNumbers
import { scrollFadeCtx } from "@/lib/kirana/context"

const styles = {
  deep: css({ [scrollFadeCtx.size]: space[24] }),
}

<div sx={[scrollFade, styles.list, styles.deep]}>{/* ... */}</div>
```

It takes any length or percentage:

```tsx showLineNumbers
const styles = {
  deep: css({ [scrollFadeCtx.size]: "15%" }),
}
```

To fade opposite edges by different amounts, set the per-edge sizes `scrollFadeCtx.topSize`, `scrollFadeCtx.bottomSize`, `scrollFadeCtx.startSize` and `scrollFadeCtx.endSize`. Each overrides `scrollFadeCtx.size` on the edge it names: an edge reads its own size, then every edge's, then the default, through Kirana's `fallback()`.

```tsx showLineNumbers
const styles = {
  uneven: css({
    [scrollFadeCtx.bottomSize]: space[8],
    [scrollFadeCtx.topSize]: space[2],
  }),
}
```

Use the logical `startSize` and `endSize` for horizontal scrollers so the sizes mirror in RTL.

The fade eases in and out over a fixed scroll distance rather than appearing at once. That distance is `scrollFadeCtx.reveal`, `6rem` by default and independent of the fade depth. Lower it for a snappier reveal or raise it for a more gradual one:

```tsx showLineNumbers
const styles = {
  snappy: css({ [scrollFadeCtx.reveal]: space[16] }),
}
```

## Disabling the Fade

Add `scrollFadeNone` after the other styles to remove the fade. Under a condition, a breakpoint or a state, set `maskImage` to `none` under it:

```tsx showLineNumbers
const styles = {
  plainFromMd: css({ maskImage: { [breakpoint.md]: "none" } }),
}

<div sx={[scrollFade, styles.list, styles.plainFromMd]}>{/* ... */}</div>
```

<!-- ::preview item="scroll-fade-none" height="548" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Fallback

The scroll-aware behavior is implemented with [CSS scroll-driven animations](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations), with no JavaScript and no scroll listeners. In browsers that do not support scroll-driven animations, `scrollFade` falls back to a static fade on both edges, and the edge styles fall back to a static fade on their edge.

Since the mask is applied to the scroll container itself, a visible scrollbar fades with the content at the edges. Give the container `scrollbarWidth: "none"`, as the demos do, if you want to hide the scrollbar entirely.

## RTL

To enable RTL support, see the [RTL guide](/docs/design-system/rtl).

`scrollFadeX` follows the reading direction. At rest, the start edge is crisp and the end edge fades. In RTL layouts that means a crisp right edge and a fade on the left, mirrored from LTR. `scrollFadeS` and `scrollFadeE` mirror the same way.

<!-- ::preview item="scroll-fade-rtl" height="288" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->
