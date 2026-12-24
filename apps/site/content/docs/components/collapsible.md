---
title: Collapsible
description: An interactive component which expands and collapses a panel.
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
keywords: [collapsible, component, base, aria, ark, vue, svelte, solid, angular]
---

# Collapsible

<!-- ::preview item="collapsible-demo" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Installation

<!-- ::installation name="collapsible" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

<!-- ::start:tabs -->

### Base UI, UI SDK, Kirana Primitives

```tsx
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

export function Example() {
  return (
    <Collapsible>
      <CollapsibleTrigger>Can I use this in my project?</CollapsibleTrigger>
      <CollapsibleContent>
        Yes. Free to use for personal and commercial projects.
      </CollapsibleContent>
    </Collapsible>
  )
}
```

### React Aria

```tsx
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible"

export function Example() {
  return (
    <Collapsible>
      <Button slot="trigger" variant="ghost">
        Can I use this in my project?
      </Button>
      <CollapsibleContent>
        Yes. Free to use for personal and commercial projects.
      </CollapsibleContent>
    </Collapsible>
  )
}
```

### Vue · Ark UI, Vue · Kirana Primitives, Vue · Reka UI, Vue · UI SDK

```vue
<script setup lang="ts">
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
</script>

<template>
  <Collapsible>
    <CollapsibleTrigger>Can I use this in my project?</CollapsibleTrigger>
    <CollapsibleContent>
      Yes. Free to use for personal and commercial projects.
    </CollapsibleContent>
  </Collapsible>
</template>
```

### Svelte · Ark UI, Svelte · Kirana Primitives, Svelte · Bits UI, Svelte · UI SDK

```svelte
<script lang="ts">
  import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
  } from "@/components/ui/collapsible"
</script>

<Collapsible>
  <CollapsibleTrigger>Can I use this in my project?</CollapsibleTrigger>
  <CollapsibleContent>
    Yes. Free to use for personal and commercial projects.
  </CollapsibleContent>
</Collapsible>
```

### Solid · Ark UI, Solid · UI SDK, Solid · Kirana Primitives

```tsx
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

export function Example() {
  return (
    <Collapsible>
      <CollapsibleTrigger>Can I use this in my project?</CollapsibleTrigger>
      <CollapsibleContent>
        Yes. Free to use for personal and commercial projects.
      </CollapsibleContent>
    </Collapsible>
  )
}
```

### Angular · NG Primitives, Angular · Kirana Primitives, Angular · UI SDK

```ts
import { Component } from "@angular/core"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

@Component({
  selector: "app-example",
  imports: [Collapsible, CollapsibleContent, CollapsibleTrigger],
  template: `
    <div kuiCollapsible>
      <button kuiCollapsibleTrigger>Can I use this in my project?</button>
      <div kuiCollapsibleContent>
        Yes. Free to use for personal and commercial projects.
      </div>
    </div>
  `,
})
export class Example {}
```

<!-- ::end:tabs -->

<!-- ::start:only react/aria -->

## Notes per base

React Aria's collapsible is its `Disclosure`: the trigger is any button with `slot="trigger"`, and it opens with `isExpanded` and `onExpandedChange` where Base UI's takes `open` and `onOpenChange`.

<!-- ::end:only -->

## Composition

Use the following composition to build a `Collapsible`:

```text
Collapsible
├── CollapsibleTrigger
└── CollapsibleContent
```

## Controlled State

<!-- ::start:only react/kirana,react/base,react/uisdk -->

Use the `open` and `onOpenChange` props to control the state.

```tsx showLineNumbers
import * as React from "react"

export function Example() {
  const [open, setOpen] = React.useState(false)

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger>Toggle</CollapsibleTrigger>
      <CollapsibleContent>Content</CollapsibleContent>
    </Collapsible>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

Use the `isExpanded` and `onExpandedChange` props to control the state.

```tsx showLineNumbers
import * as React from "react"

export function Example() {
  const [open, setOpen] = React.useState(false)

  return (
    <Collapsible isExpanded={open} onExpandedChange={setOpen}>
      <CollapsibleTrigger>Toggle</CollapsibleTrigger>
      <CollapsibleContent>Content</CollapsibleContent>
    </Collapsible>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

Use `v-model:open` to control the state.

```vue
<script setup lang="ts">
import { ref } from "vue"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

const open = ref(false)
</script>

<template>
  <Collapsible v-model:open="open">
    <CollapsibleTrigger>Toggle</CollapsibleTrigger>
    <CollapsibleContent>Content</CollapsibleContent>
  </Collapsible>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

Use the `open` and `onOpenChange` props to control the state. `onOpenChange` is given `{ open }`.

```svelte
<script lang="ts">
  import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
  } from "@/components/ui/collapsible"

  let open = $state(false)
</script>

<Collapsible
  {open}
  onOpenChange={(details: { open: boolean }) => (open = details.open)}
>
  <CollapsibleTrigger>Toggle</CollapsibleTrigger>
  <CollapsibleContent>Content</CollapsibleContent>
</Collapsible>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

Use the `open` and `onOpenChange` props to control the state. `onOpenChange` is given `{ open }`.

```tsx
import { createSignal } from "solid-js"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

export function Example() {
  const [open, setOpen] = createSignal(false)

  return (
    <Collapsible
      open={open()}
      onOpenChange={(details: { open: boolean }) => setOpen(details.open)}
    >
      <CollapsibleTrigger>Toggle</CollapsibleTrigger>
      <CollapsibleContent>Content</CollapsibleContent>
    </Collapsible>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

Use `[(open)]` with a signal to control the state.

```ts
import { Component, signal } from "@angular/core"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

@Component({
  selector: "app-example",
  imports: [Collapsible, CollapsibleContent, CollapsibleTrigger],
  template: `
    <div kuiCollapsible [(open)]="open">
      <button kuiCollapsibleTrigger>Toggle</button>
      <div kuiCollapsibleContent>Content</div>
    </div>
  `,
})
export class Example {
  protected readonly open = signal(false)
}
```

<!-- ::end:only -->

## Basic

<!-- ::preview item="collapsible-basic" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Settings Panel

Use a trigger button to reveal additional settings.

<!-- ::preview item="collapsible-settings" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## File Tree

Use nested collapsibles to build a file tree. In a conversation, this is the [File Tree](/docs/ai-elements/file-tree) pattern.

<!-- ::preview item="collapsible-file-tree" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl).

<!-- ::preview item="collapsible-rtl" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

## API Reference

<!-- ::start:only react/base -->

See the [Base UI](https://base-ui.com/react/components/collapsible#api-reference) documentation for more information.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

See the [React Aria](https://react-aria.adobe.com/Disclosure#api) documentation for more information.

<!-- ::end:only -->

<!-- ::start:only vue/ark -->

See the [Ark UI Collapsible](https://ark-ui.com/vue/docs/components/collapsible#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/reka -->

See the [Reka UI Collapsible](https://reka-ui.com/docs/components/collapsible#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/ark -->

See the [Ark UI Collapsible](https://ark-ui.com/svelte/docs/components/collapsible#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/bits -->

See the [Bits UI Collapsible](https://bits-ui.com/docs/components/collapsible#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

See the [Ark UI Collapsible](https://ark-ui.com/solid/docs/components/collapsible#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only angular/ng -->

See the [ng-primitives Collapsible](https://angularprimitives.com/primitives/collapsible) documentation.

<!-- ::end:only -->

<!-- ::start:only react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana -->

See the primitives' [Collapsible](/docs/primitives/components/collapsible) page.

<!-- ::end:only -->

<!-- ::start:only react/uisdk -->

See the [UI SDK Collapsible](https://ui-sdk.dev/docs/react/components/collapsible) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/uisdk -->

See the [UI SDK Collapsible](https://ui-sdk.dev/docs/vue/components/collapsible) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/uisdk -->

See the [UI SDK Collapsible](https://ui-sdk.dev/docs/svelte/components/collapsible) documentation.

<!-- ::end:only -->

<!-- ::start:only solid/uisdk -->

See the [UI SDK Collapsible](https://ui-sdk.dev/docs/solid/components/collapsible) documentation.

<!-- ::end:only -->

<!-- ::start:only angular/uisdk -->

See the [UI SDK Collapsible](https://ui-sdk.dev/docs/angular/components/collapsible) documentation.

<!-- ::end:only -->

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.
