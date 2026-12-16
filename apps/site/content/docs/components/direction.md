---
title: Direction
description: A provider component that sets the text direction for your application.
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
  [
    direction,
    rtl,
    ltr,
    provider,
    component,
    base,
    aria,
    ark,
    vue,
    svelte,
    angular,
  ]
---

# Direction

The `DirectionProvider` component is used to set the text direction (`ltr` or `rtl`) for your
application. This is essential for supporting right-to-left languages like Arabic, Hebrew, and
Persian.

Here's a preview of the component in RTL mode. Use the language selector to switch the language. To
see more examples, look for the RTL section on components pages.

<!-- ::preview item="card-rtl" height="480" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

## Installation

<!-- ::installation name="direction" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

```tsx
import { DirectionProvider } from "@/components/ui/direction"
```

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
<html dir="rtl">
  <body>
    <DirectionProvider direction="rtl">
      {/* Your app content */}
    </DirectionProvider>
  </body>
</html>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<!-- The direction follows the locale. -->
<template>
  <DirectionProvider locale="ar">
    <!-- Your app content -->
  </DirectionProvider>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<!-- The direction follows the locale. -->
<DirectionProvider locale="ar">
  <!-- Your app content -->
</DirectionProvider>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
{
  /* Ark UI reads the direction from the locale. */
}
;<DirectionProvider locale="ar">{/* Your app content */}</DirectionProvider>
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import { DirectionProvider } from "@/components/ui/direction"

@Component({
  selector: "app-example",
  imports: [DirectionProvider],
  template: `
    <div dir="rtl">
      <ng-container kuiDirectionProvider direction="rtl">
        <!-- Your app content -->
      </ng-container>
    </div>
  `,
})
export class Example {}
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

React Aria reads the direction from the locale: given only a `direction`, the provider keeps the
current locale and sets its script to Arabic or Latin, which forces that direction. Pass a
`locale` to choose it yourself.

<!-- ::end:only -->

## useDirection

`useDirection` gives the current direction, to a component inside the provider.

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
import { useDirection } from "@/components/ui/direction"

function MyComponent() {
  const direction = useDirection()
  return <div>Current direction: {direction}</div>
}
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/reka -->

```vue
<script setup lang="ts">
import { useDirection } from "@/components/ui/direction"

const direction = useDirection()
</script>

<template>
  <div>Current direction: {{ direction }}</div>
</template>
```

<!-- ::end:only -->

<!-- ::start:only vue/ark,vue/uisdk -->

```vue
<script setup lang="ts">
import { useDirection } from "@/components/ui/direction"

const direction = useDirection()
</script>

<template>
  <div>Current direction: {{ direction.dir }}</div>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<script lang="ts">
  import { useDirection } from "@/components/ui/direction"

  const direction = useDirection()
</script>

<div>Current direction: {direction().dir}</div>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
import { useDirection } from "@/components/ui/direction"

function MyComponent() {
  const direction = useDirection()
  return <div>Current direction: {direction().dir}</div>
}
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import { useDirection } from "@/components/ui/direction"

@Component({
  selector: "app-my-component",
  template: `<div>Current direction: {{ direction() }}</div>`,
})
export class MyComponent {
  protected readonly direction = useDirection()
}
```

<!-- ::end:only -->

<!-- ::start:only angular/ng -->

`useDirection` is the Angular CDK's `Directionality`, which a component injects.

```ts
import { Component, inject } from "@angular/core"
import { useDirection } from "@/components/ui/direction"

@Component({
  selector: "app-my-component",
  template: `<div>Current direction: {{ direction.valueSignal() }}</div>`,
})
export class MyComponent {
  protected readonly direction = inject(useDirection)
}
```

<!-- ::end:only -->

## API Reference

<!-- ::start:only react/base -->

See the [Base UI Direction Provider](https://base-ui.com/react/utils/direction-provider#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

See the [React Aria I18nProvider](https://react-aria.adobe.com/I18nProvider#api) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/ark -->

See the [Ark UI Locale](https://ark-ui.com/vue/docs/utilities/locale#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/reka -->

See the [Reka UI Config Provider](https://reka-ui.com/docs/utilities/config-provider#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/ark -->

See the [Ark UI Locale](https://ark-ui.com/svelte/docs/utilities/locale#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/bits -->

Bits UI has no direction provider: this one is the registry's own, a context each part reads for its `dir`.

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

See the [Ark UI Locale](https://ark-ui.com/solid/docs/utilities/locale#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only angular/ng -->

Angular's provides the Angular CDK's [`Directionality`](https://material.angular.dev/cdk/bidi/overview), which a part reads with `inject(Directionality)`; the registry's own parts read the page's direction where they place things, as Base UI's do.

<!-- ::end:only -->

<!-- ::start:only react/kirana -->

It is Kirana Primitives' own, exported as it is: `DirectionProvider` takes `direction` (`"ltr"` or `"rtl"`), and `useDirection()` gives the nearest provider's, `"ltr"` outside one.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,svelte/kirana,solid/kirana -->

`DirectionProvider` takes `locale` (`"en-US"` by default) and gives its direction to Kirana Primitives' parts inside it.

<!-- ::end:only -->

<!-- ::start:only angular/kirana -->

`kuiDirectionProvider` is Kirana Primitives' own (`kpDirection`): it takes `direction`, `"ltr"` or `"rtl"`, and draws no element.

<!-- ::end:only -->

<!-- ::start:only react/uisdk,angular/uisdk -->

UI SDK has no direction provider: its parts read the `dir` of the element they are laid out in. This one takes `direction` (`"ltr"`, the default, or `"rtl"`) and gives it to `useDirection()`.

<!-- ::end:only -->

<!-- ::start:only vue/uisdk,svelte/uisdk,solid/uisdk -->

UI SDK has no direction provider: its parts read the `dir` of the element they are laid out in. This one takes `locale` (`"en-US"` by default) and gives it, with its direction, to `useDirection()`.

<!-- ::end:only -->
