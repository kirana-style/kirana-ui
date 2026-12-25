---
title: Toast
description: A succinct message that is displayed temporarily.
section: components
variants:
  [
    react/kirana,
    react/base,
    react/uisdk,
    vue/kirana,
    vue/ark,
    vue/reka,
    vue/uisdk,
    svelte/kirana,
    svelte/ark,
    svelte/uisdk,
    solid/kirana,
    solid/ark,
    solid/uisdk,
    angular/kirana,
    angular/ng,
    angular/uisdk,
  ]
keywords:
  [toast, notification, component, base, ark, vue, svelte, solid, angular]
---

# Toast

<!-- ::preview item="toast-demo" height="300" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Installation

<!-- ::installation name="toast" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

Then add the `Toaster` component to your root layout:

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```tsx
import { Toaster } from "@/components/ui/toast"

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

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<script setup lang="ts">
import { Toaster } from "@/components/ui/toast"
</script>

<template>
  <main><RouterView /></main>
  <Toaster />
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/uisdk -->

```svelte
<script lang="ts">
  import type { Snippet } from "svelte"

  import { Toaster } from "@/components/ui/toast"

  let { children }: { children: Snippet } = $props()
</script>

<main>
  {@render children()}
</main>
<Toaster />
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
import type { JSX } from "solid-js"

import { Toaster } from "@/components/ui/toast"

export function Layout(props: { children?: JSX.Element }) {
  return (
    <>
      <main>{props.children}</main>
      <Toaster />
    </>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import { RouterOutlet } from "@angular/router"

import { Toaster } from "@/components/ui/toast"

@Component({
  selector: "app-root",
  imports: [RouterOutlet, Toaster],
  template: `
    <main><router-outlet /></main>
    <kui-toast-toaster />
  `,
})
export class App {}
```

<!-- ::end:only -->

## Usage

```tsx
import { toast } from "@/components/ui/toast"
```

```tsx
toast.add({
  title: "Event created",
  description: "Sunday, December 3 at 9:00 AM",
})
```

## Types

Set the `type` option to render a status icon. The built-in renderer recognizes
`success`, `info`, `warning`, `error`, and `loading`. Each status icon has its colour, where
shadcn/ui's keep the text's but the error's: green for `success`, sky for `info`, orange for
`warning` and the destructive red for `error`.

<!-- ::preview item="toast-types" height="300" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Action

Pass button props with `actionProps` to render an action.

```tsx
const id = toast.add({
  title: "Event created",
  actionProps: {
    children: "Undo",
    onClick() {
      toast.close(id)
    },
  },
})
```

## Promise

Use `toast.promise` to update one toast as an asynchronous task moves through
loading, success, and error states.

<!-- ::preview item="toast-promise" height="300" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## API Reference

<!-- ::start:only react/base -->

See the [Base UI Toast documentation](https://base-ui.com/react/components/toast)
for details about manager options, stacking, swipe dismissal, and the primitive
API.

<!-- ::end:only -->

<!-- ::start:only vue/ark -->

`toast` takes Base UI's calls (`add`, `close`, `update` and `promise`, with `title`,
`description`, `type`, `timeout` and `actionProps`) and makes the toasts with Ark UI's toaster,
which `toaster` is; it places them at the bottom end, three at most, as Base UI's are. See the
[Ark UI Toast documentation](https://ark-ui.com/vue/docs/components/toast#api-reference) for the
toaster's own options and the parts.

<!-- ::end:only -->

<!-- ::start:only vue/reka -->

`toast` takes Base UI's calls (`add`, `close`, `update` and `promise`, with `title`,
`description`, `type`, `timeout` and `actionProps`) and makes the toasts with Reka UI's toast
manager, which `toaster` is; it places them at the bottom end, three at most, as Base UI's are. See
the [Reka UI Toast documentation](https://reka-ui.com/docs/components/toast#api-reference) for the
manager's own options and the parts.

<!-- ::end:only -->

<!-- ::start:only svelte/ark -->

`toast` takes Base UI's calls (`add`, `close`, `update` and `promise`, with `title`,
`description`, `type`, `timeout` and `actionProps`) and makes the toasts with Ark UI's toaster,
which `toaster` is; it places them at the bottom end, three at most, as Base UI's are. See the
[Ark UI Toast documentation](https://ark-ui.com/svelte/docs/components/toast#api-reference) for the
toaster's own options and the parts.

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

`toast` takes Base UI's calls (`add`, `close`, `update` and `promise`, with `title`,
`description`, `type`, `timeout` and `actionProps`) and makes the toasts with Ark UI's toaster,
which `toaster` is; it places them at the bottom end, three at most, as Base UI's are. See the
[Ark UI Toast documentation](https://ark-ui.com/solid/docs/components/toast#api-reference) for the
toaster's own options and the parts.

<!-- ::end:only -->

<!-- ::start:only angular/ng -->

`toast` takes Base UI's calls (`add`, `close`, `update` and `promise`, with `title`,
`description`, `type`, `timeout`, `priority` and `actionProps`), and `<kui-toast-toaster />` draws
the toasts as Base UI's: at the bottom end, three at most, each gone after five seconds unless the
stack is hovered or focused, swiped away down or to the right, closed by Escape; F6 moves the focus
into them. NG Primitives has no toast primitive, so this is the registry's own, written after Base UI's.
See the [Base UI Toast documentation](https://base-ui.com/react/components/toast) for how it
behaves.

<!-- ::end:only -->

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.

<!-- ::start:only react/kirana,react/base,react/uisdk -->

### Labels

The words Toast writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part         | Prop    | Default         | Labels key    |
| ------------ | ------- | --------------- | ------------- |
| `ToastClose` | `label` | `"Close toast"` | `toast.close` |

<!-- ::end:only -->
