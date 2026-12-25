---
title: Spinner
description: An indicator that can be used to show a loading state.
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
  [spinner, loading, loader, component, base, aria, ark, vue, svelte, solid]
---

# Spinner

<!-- ::preview item="spinner-demo" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Installation

<!-- ::installation name="spinner" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

```tsx
import { Spinner } from "@/components/ui/spinner"
```

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
<Spinner />
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<template>
  <Spinner />
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<Spinner />
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
<Spinner />
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import { Spinner } from "@/components/ui/spinner"

@Component({
  selector: "app-example",
  imports: [Spinner],
  template: ` <svg kuiSpinner></svg> `,
})
export class Example {}
```

<!-- ::end:only -->

## Customization

You can replace the default spinner icon with any other icon by editing the `Spinner` component.

<!-- ::preview item="spinner-custom" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
import { props } from "@kirana-style/core"
import { LoaderIcon } from "lucide-react"

import type { Sx } from "@/lib/kirana/sx"
import { spinner } from "./spinner.styles"

function Spinner({
  sx,
  ...rest
}: Omit<React.ComponentProps<"svg">, "className"> & { sx?: Sx }) {
  return (
    <LoaderIcon
      role="status"
      aria-label="Loading"
      {...rest}
      {...props(spinner, sx)}
    />
  )
}

export { Spinner }
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue title="components/ui/spinner/Spinner.vue"
<script setup lang="ts">
import { LoaderIcon } from "@lucide/vue"
import { useSx } from "@kirana-style/core/vue"

import { spinner } from "../spinner.styles"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
</script>

<template>
  <LoaderIcon
    role="status"
    aria-label="Loading"
    v-bind="attrs"
    :sx="[spinner, sx]"
  />
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte title="components/ui/spinner/Spinner.svelte"
<script lang="ts">
  import { LoaderIcon } from "@lucide/svelte"
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"

  import { spinner } from "../spinner.styles"

  let {
    class: className,
    ...rest
  }: { class?: ClassValue | null; [attribute: string]: unknown } = $props()
</script>

<LoaderIcon
  role="status"
  aria-label="Loading"
  {...rest}
  sx={[spinner, className as Sx]}
/>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

In `components/ui/spinner.tsx`, draw another icon where the spinner's is, with the same `role`,
`aria-label` and style.

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

In `components/ui/spinner.ts`, put another icon's `<svg>` in the template, with the same `width`,
`height` and `aria-hidden`: the spinner is the `<svg kuiSpinner>` around it, which turns.

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

The icon takes its style as `props(…)`, not `sx`: it is a component from a package, which does not
read `sx`.

<!-- ::end:only -->

## Size

Use the `size-*` utility class to change the size of the spinner.

<!-- ::preview item="spinner-size" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Button

Add a spinner to a button to indicate a loading state. Place the `<Spinner />` before the label with `data-icon="inline-start"` for a start position, or after the label with `data-icon="inline-end"` for an end position.

<!-- ::preview item="spinner-button" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Badge

Add a spinner to a badge to indicate a loading state. Place the `<Spinner />` before the label with `data-icon="inline-start"` for a start position, or after the label with `data-icon="inline-end"` for an end position.

<!-- ::preview item="spinner-badge" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Input Group

<!-- ::preview item="spinner-input-group" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Empty

<!-- ::preview item="spinner-empty" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl).

<!-- ::preview item="spinner-rtl" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

## API Reference

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk -->

### Spinner

The spinner's name is a prop, read from the [labels provider](/docs/design-system/labels) when it is
not given, and in English when there is none. Its other props are an `svg`'s.

| Prop    | Type     | Default     | Labels key      |
| ------- | -------- | ----------- | --------------- |
| `label` | `string` | `"Loading"` | `spinner.label` |
| `sx`    | `Sx`     | -           | -               |

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

### kuiSpinner

The spinner's name is an input, read from the [labels provider](/docs/design-system/labels) when it
is not given, and in English when there is none. It goes on an `svg`: `<svg kuiSpinner></svg>`.

| Input   | Type     | Default     | Labels key      |
| ------- | -------- | ----------- | --------------- |
| `label` | `string` | `"Loading"` | `spinner.label` |
| `sx`    | `Sx`     | -           | -               |

<!-- ::end:only -->
