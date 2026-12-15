---
title: Tooltip
description: A popup that displays information related to an element when it receives focus or is hovered.
section: components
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
keywords: [tooltip, component, base, aria, ark, vue, svelte, solid, angular]
---

# Tooltip

<!-- ::preview item="tooltip-demo" height="300" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Installation

<!-- ::installation name="tooltip" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

<!-- ::start:tabs -->

### Base UI, UI SDK, Kirana Primitives

```tsx
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function Example() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="outline" />}>
        Hover
      </TooltipTrigger>
      <TooltipContent>Add to library</TooltipContent>
    </Tooltip>
  )
}
```

### React Aria

```tsx
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip"

export function Example() {
  return (
    <TooltipTrigger>
      <Button variant="outline">Hover</Button>
      <Tooltip>Add to library</Tooltip>
    </TooltipTrigger>
  )
}
```

### Vue · Ark UI, Vue · Kirana Primitives, Vue · Reka UI, Vue · UI SDK

```vue
<script setup lang="ts">
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
</script>

<template>
  <Tooltip>
    <TooltipTrigger as-child>
      <Button variant="outline">Hover</Button>
    </TooltipTrigger>
    <TooltipContent>Add to library</TooltipContent>
  </Tooltip>
</template>
```

### Svelte · Ark UI, Svelte · Kirana Primitives, Svelte · Bits UI, Svelte · UI SDK

```svelte
<script lang="ts">
  import { Button } from "@/components/ui/button"
  import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
  } from "@/components/ui/tooltip"
</script>

<Tooltip>
  <TooltipTrigger>
    {#snippet asChild(props)}
      <Button {...props()} variant="outline">Hover</Button>
    {/snippet}
  </TooltipTrigger>
  <TooltipContent>Add to library</TooltipContent>
</Tooltip>
```

### Solid · Ark UI, Solid · UI SDK, Solid · Kirana Primitives

```tsx
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function Example() {
  return (
    <Tooltip>
      <TooltipTrigger
        asChild={(props) => (
          <Button {...props()} variant="outline">
            Hover
          </Button>
        )}
      />
      <TooltipContent>Add to library</TooltipContent>
    </Tooltip>
  )
}
```

### Angular · NG Primitives, Angular · Kirana Primitives, Angular · UI SDK

```ts
import { Component } from "@angular/core"

import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

@Component({
  selector: "app-example",
  imports: [Button, Tooltip, TooltipContent, TooltipTrigger],
  template: `
    <ng-container kuiTooltip>
      <button kuiButton kuiTooltipTrigger variant="outline">Hover</button>
      <div kuiTooltipContent><p>Add to library</p></div>
    </ng-container>
  `,
})
export class Example {}
```

<!-- ::end:tabs -->

## Composition

Use the following composition to build a `Tooltip`:

<!-- ::start:only react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

```text
Tooltip
├── TooltipTrigger
└── TooltipContent
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```text
TooltipTrigger
├── Button
└── Tooltip
```

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

## Side

Use the `side` prop of the content to change the position of the tooltip.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

## Placement

Use the `placement` prop to change the position of the tooltip.

<!-- ::end:only -->

<!-- ::preview item="tooltip-sides" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## With Keyboard Shortcut

<!-- ::preview item="tooltip-keyboard" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Disabled Button

Show a tooltip on a disabled button by wrapping it with a span.

<!-- ::preview item="tooltip-disabled" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl).

<!-- ::preview item="tooltip-rtl" height="300" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

## API Reference

<!-- ::start:only react/base -->

See the [Base UI Tooltip](https://base-ui.com/react/components/tooltip#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

See the [React Aria Tooltip](https://react-aria.adobe.com/Tooltip#api) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/ark -->

See the [Ark UI Tooltip](https://ark-ui.com/vue/docs/components/tooltip#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/reka -->

See the [Reka UI Tooltip](https://reka-ui.com/docs/components/tooltip#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/ark -->

See the [Ark UI Tooltip](https://ark-ui.com/svelte/docs/components/tooltip#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/bits -->

See the [Bits UI Tooltip](https://bits-ui.com/docs/components/tooltip#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

See the [Ark UI Tooltip](https://ark-ui.com/solid/docs/components/tooltip#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only angular/ng -->

Angular's popups are the registry's own layer on Floating UI (`lib/angular/popup.ts`), in Base UI's markup: it takes Base UI's props (`side`, `align`, `sideOffset`, `alignOffset`, `[(open)]`, `defaultOpen`).

<!-- ::end:only -->

<!-- ::start:only react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana -->

See the primitives' [Tooltip](/docs/primitives/components/tooltip) page.

<!-- ::end:only -->

<!-- ::start:only react/uisdk -->

See the [UI SDK Tooltip](https://ui-sdk.dev/docs/react/components/tooltip) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/uisdk -->

See the [UI SDK Tooltip](https://ui-sdk.dev/docs/vue/components/tooltip) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/uisdk -->

See the [UI SDK Tooltip](https://ui-sdk.dev/docs/svelte/components/tooltip) documentation.

<!-- ::end:only -->

<!-- ::start:only solid/uisdk -->

See the [UI SDK Tooltip](https://ui-sdk.dev/docs/solid/components/tooltip) documentation.

<!-- ::end:only -->

<!-- ::start:only angular/uisdk -->

See the [UI SDK Tooltip](https://ui-sdk.dev/docs/angular/components/tooltip) documentation.

<!-- ::end:only -->

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.
