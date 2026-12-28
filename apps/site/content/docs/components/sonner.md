---
title: Sonner
description: An opinionated toast component.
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
keywords:
  [sonner, toast, notification, component, base, aria, ark, vue, svelte, solid]
---

# Sonner

<!-- ::preview item="sonner-demo" height="300" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## About

Sonner is built and maintained by [emilkowalski](https://twitter.com/emilkowalski).

## Installation

<!-- ::installation name="sonner" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

Then add the `Toaster` to your root layout:

<!-- ::start:tabs -->

### Base UI, UI SDK, Kirana Primitives, React Aria

```tsx
import { Toaster } from "@/components/ui/sonner"

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <main>{children}</main>
        <Toaster />
      </body>
    </html>
  )
}
```

### Vue · Ark UI, Vue · Kirana Primitives, Vue · Reka UI, Vue · UI SDK

```vue
<script setup lang="ts">
import { Toaster } from "@/components/ui/sonner"
</script>

<template>
  <main><slot /></main>
  <Toaster />
</template>
```

### Svelte · Ark UI, Svelte · Kirana Primitives, Svelte · Bits UI, Svelte · UI SDK

```svelte
<script lang="ts">
  import type { Snippet } from "svelte"

  import { Toaster } from "@/components/ui/sonner"

  let { children }: { children: Snippet } = $props()
</script>

<main>{@render children()}</main>
<Toaster />
```

### Solid · Ark UI, Solid · UI SDK, Solid · Kirana Primitives

```tsx
import { Toaster } from "@/components/ui/sonner"

export function App() {
  return (
    <>
      <main>{/* Your app content */}</main>
      <Toaster />
    </>
  )
}
```

### Angular · NG Primitives, Angular · Kirana Primitives, Angular · UI SDK

```ts
import { Component } from "@angular/core"

import { Toaster } from "@/components/ui/sonner"

@Component({
  selector: "app-root",
  imports: [Toaster],
  template: `
    <main><!-- Your app content --></main>
    <kui-toaster />
  `,
})
export class App {}
```

<!-- ::end:tabs -->

shadcn/ui's `Toaster` reads the colour mode from `next-themes`; this one takes Sonner's `theme`
prop (`light`, `dark` or `system`, the default), so pass it from wherever your app keeps the mode.

<!-- ::start:only react/uisdk,vue/uisdk,svelte/uisdk,solid/uisdk,angular/uisdk -->

UI SDK draws its dialogs in the browser's top layer, over anything a `z-index` can raise. This
`Toaster` is in the top layer too, so a toast shown while a dialog is open is over it, takes a press,
and pressing it leaves the dialog open.

<!-- ::end:only -->

## Usage

<!-- ::start:tabs -->

### Base UI, UI SDK, Kirana Primitives, React Aria

```tsx
import { toast } from "sonner"
```

```tsx
toast("Event has been created.")
```

### Vue · Ark UI, Vue · Kirana Primitives, Vue · Reka UI, Vue · UI SDK

```vue
<script setup lang="ts">
import { toast } from "vue-sonner"

import { Button } from "@/components/ui/button"
</script>

<template>
  <Button @click="toast('Event has been created.')">Show Toast</Button>
</template>
```

### Svelte · Ark UI, Svelte · Kirana Primitives, Svelte · Bits UI, Svelte · UI SDK

```svelte
<script lang="ts">
  import { toast } from "svelte-sonner"

  import { Button } from "@/components/ui/button"
</script>

<Button onclick={() => toast("Event has been created.")}>Show Toast</Button>
```

### Solid · Ark UI, Solid · UI SDK, Solid · Kirana Primitives

```tsx
import { toast } from "solid-sonner"

import { Button } from "@/components/ui/button"

export function Example() {
  return (
    <Button onClick={() => toast("Event has been created.")}>Show Toast</Button>
  )
}
```

### Angular · NG Primitives, Angular · Kirana Primitives, Angular · UI SDK

On Angular, `toast()` comes from `ngx-sonner`, Sonner's Angular port:

```ts
import { Component } from "@angular/core"
import { toast } from "ngx-sonner"

import { Button } from "@/components/ui/button"

@Component({
  selector: "app-example",
  imports: [Button],
  template: `
    <button kuiButton (click)="toast('Event has been created.')">
      Show Toast
    </button>
  `,
})
export class Example {
  protected readonly toast = toast
}
```

<!-- ::end:tabs -->

## Types

<!-- ::preview item="sonner-types" height="300" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Description

<!-- ::preview item="sonner-description" height="300" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Position

Use the `position` prop to change the position of the toast.

<!-- ::preview item="sonner-position" height="300" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## API Reference

See the [Sonner API Reference](https://sonner.emilkowal.ski/getting-started) for more information.

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

See the [ngx-sonner](https://github.com/tutkli/ngx-sonner) documentation: Sonner's Angular port, which takes Sonner's options, its toaster's through `provideSonner`, and each type's icon as a template inside the toaster (`<ng-template #successIcon>`).

<!-- ::end:only -->
