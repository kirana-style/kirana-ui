---
title: Carousel
description: A carousel with motion and swipe.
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
    carousel,
    slider,
    slides,
    embla,
    component,
    base,
    aria,
    ark,
    vue,
    svelte,
    solid,
  ]
---

# Carousel

<!-- ::preview item="carousel-demo" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## About

<!-- ::start:only react/base,react/aria,react/uisdk,vue/ark,vue/reka,vue/uisdk,svelte/ark,svelte/bits,svelte/uisdk,solid/ark,angular/ng -->

The carousel component is built using the [Embla Carousel](https://www.embla-carousel.com/) library.

<!-- ::end:only -->

<!-- ::start:only solid/uisdk -->

The carousel component is built on UI SDK's [Carousel](https://ui-sdk.dev/docs/solid/components/carousel), which scrolls natively.

<!-- ::end:only -->

<!-- ::start:only angular/uisdk -->

The carousel component is built on UI SDK's [Carousel](https://ui-sdk.dev/docs/angular/components/carousel), which scrolls natively.

<!-- ::end:only -->

<!-- ::start:only react/kirana -->

The carousel component is built on Kirana Primitives' Carousel (`@kirana-ui/react/carousel`), which
scrolls natively: the content is the scroll box, each slide snaps at its start, a mouse drags it, and
the scrollbar is hidden. It takes the same parts and props as the other variants, with its own
types in place of Embla's:

| Prop          | What it takes                                                                                                                                                                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `opts`        | `align` (where a slide rests in the view: `"start"`, `"center"`, the default, or `"end"`), `loop` (Next at the last slide goes to the first, Previous at the first to the last) and `direction` (`"ltr"` or `"rtl"`, written as the root's `dir`) |
| `autoplay`    | In place of `plugins`: `true` (every 4 seconds), a delay in milliseconds, or `{ delay, stopOnInteraction }`. It waits while the pointer is over the carousel or focus is inside it, and without `loop` it stops at the last slide                 |
| `orientation` | `"horizontal"` or `"vertical"`                                                                                                                                                                                                                    |
| `setApi`      | Called with a `CarouselApi`: `selectedScrollSnap()`, `scrollSnapList()` (one entry per slide), `canScrollPrev()`, `canScrollNext()`, `scrollPrev()`, `scrollNext()`, `scrollTo(index)`, and `on`/`off` for `"select"` and `"reInit"`              |

The left and right arrow keys go back and on a slide while focus is inside the carousel.

<!-- ::end:only -->

<!-- ::start:only solid/kirana -->

The carousel component is built on Kirana Primitives' Carousel (`@kirana-ui/solid/carousel`), which
scrolls natively: the content is the scroll box, each slide snaps at its start, a mouse drags it, and
the scrollbar is hidden. It takes the same parts and props as the other variants, with its own
types in place of Embla's:

| Prop          | What it takes                                                                                                                                                                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `opts`        | `align` (where a slide rests in the view: `"start"`, `"center"`, the default, or `"end"`), `loop` (Next at the last slide goes to the first, Previous at the first to the last) and `direction` (`"ltr"` or `"rtl"`, written as the root's `dir`) |
| `autoplay`    | In place of `plugins`: `true` (every 4 seconds), a delay in milliseconds, or `{ delay, stopOnInteraction }`. It waits while the pointer is over the carousel or focus is inside it, and without `loop` it stops at the last slide                 |
| `orientation` | `"horizontal"` or `"vertical"`                                                                                                                                                                                                                    |
| `setApi`      | Called once with a `CarouselApi`: `selectedScrollSnap()`, `scrollSnapList()` (one entry per slide), `canScrollPrev()`, `canScrollNext()`, `scrollPrev()`, `scrollNext()`, `scrollTo(index)`, and `on`/`off` for `"select"` and `"reInit"`         |

The left and right arrow keys go back and on a slide while focus is inside the carousel.

<!-- ::end:only -->

<!-- ::start:only angular/kirana -->

The carousel component is built on Kirana Primitives' Carousel (`KpCarousel` and its parts from
`@kirana-ui/angular`, which `kuiCarousel` and its parts host), which scrolls natively: the content
is the scroll box, each slide snaps at its start, a mouse drags it, and the scrollbar is hidden. It
takes the same directives and inputs as the other variant, with its own types in place of Embla's:

| Input or output | What it takes                                                                                                                                                                                                                                             |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[opts]`        | `align` (where a slide rests in the view: `"start"`, `"center"`, the default, or `"end"`), `loop` (Next at the last slide goes to the first, Previous at the first to the last) and `direction` (`"ltr"` or `"rtl"`, written as the root's `dir`)         |
| `[autoplay]`    | In place of `[plugins]`: present (every 4 seconds), a delay in milliseconds, or `{ delay, stopOnInteraction }`. It waits while the pointer is over the carousel or focus is inside it, and without `loop` it stops at the last slide                      |
| `[orientation]` | `"horizontal"` or `"vertical"`                                                                                                                                                                                                                            |
| `(setApi)`      | Emits a `CarouselApi` once the carousel is drawn: `selectedScrollSnap()`, `scrollSnapList()` (one entry per slide), `canScrollPrev()`, `canScrollNext()`, `scrollPrev()`, `scrollNext()`, `scrollTo(index)`, and `on`/`off` for `"select"` and `"reInit"` |

The left and right arrow keys go back and on a slide while focus is inside the carousel.

<!-- ::end:only -->

<!-- ::start:only vue/kirana -->

The carousel component is built on Kirana Primitives' Carousel (`@kirana-ui/vue/carousel`), which
scrolls natively: the content is the scroll box, each slide snaps at its start, a mouse drags it, and
the scrollbar is hidden. It takes the same parts and props as the other variants, with its own
types in place of Embla's:

| Prop          | What it takes                                                                                                                                                                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `:opts`       | `align` (where a slide rests in the view: `'start'`, `'center'`, the default, or `'end'`), `loop` (Next at the last slide goes to the first, Previous at the first to the last) and `direction` (`'ltr'` or `'rtl'`, written as the root's `dir`) |
| `:autoplay`   | In place of `:plugins`: `true` (every 4 seconds), a delay in milliseconds, or `{ delay, stopOnInteraction }`. It waits while the pointer is over the carousel or focus is inside it, and without `loop` it stops at the last slide                |
| `orientation` | `"horizontal"` or `"vertical"`                                                                                                                                                                                                                    |
| `:set-api`    | Called once mounted with a `CarouselApi`: `selectedScrollSnap()`, `scrollSnapList()` (one entry per slide), `canScrollPrev()`, `canScrollNext()`, `scrollPrev()`, `scrollNext()`, `scrollTo(index)`, and `on`/`off` for `"select"` and `"reInit"` |

The left and right arrow keys go back and on a slide while focus is inside the carousel.

<!-- ::end:only -->

<!-- ::start:only svelte/kirana -->

The carousel component is built on Kirana Primitives' Carousel (`@kirana-ui/svelte/carousel`),
which scrolls natively: the content is the scroll box, each slide snaps at its start, a mouse drags
it, and the scrollbar is hidden. It takes the same parts and props as the other variants, with its
own types in place of Embla's:

| Prop          | What it takes                                                                                                                                                                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `opts`        | `align` (where a slide rests in the view: `"start"`, `"center"`, the default, or `"end"`), `loop` (Next at the last slide goes to the first, Previous at the first to the last) and `direction` (`"ltr"` or `"rtl"`, written as the root's `dir`) |
| `autoplay`    | In place of `plugins`: `true` (every 4 seconds), a delay in milliseconds, or `{ delay, stopOnInteraction }`. It waits while the pointer is over the carousel or focus is inside it, and without `loop` it stops at the last slide                 |
| `orientation` | `"horizontal"` or `"vertical"`                                                                                                                                                                                                                    |
| `setApi`      | Called once mounted with a `CarouselApi`: `selectedScrollSnap()`, `scrollSnapList()` (one entry per slide), `canScrollPrev()`, `canScrollNext()`, `scrollPrev()`, `scrollNext()`, `scrollTo(index)`, and `on`/`off` for `"select"` and `"reInit"` |

The left and right arrow keys go back and on a slide while focus is inside the carousel.

<!-- ::end:only -->

## Installation

<!-- ::installation name="carousel" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

```tsx
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
```

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
<Carousel>
  <CarouselContent>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<template>
  <Carousel>
    <CarouselContent>
      <CarouselItem>...</CarouselItem>
      <CarouselItem>...</CarouselItem>
      <CarouselItem>...</CarouselItem>
    </CarouselContent>
    <CarouselPrevious />
    <CarouselNext />
  </Carousel>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<Carousel>
  <CarouselContent>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
<Carousel>
  <CarouselContent>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

@Component({
  selector: "app-example",
  imports: [
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
  ],
  template: `
    <div kuiCarousel>
      <div kuiCarouselContent>
        <div kuiCarouselItem>...</div>
        <div kuiCarouselItem>...</div>
        <div kuiCarouselItem>...</div>
      </div>
      <button kuiCarouselPrevious></button>
      <button kuiCarouselNext></button>
    </div>
  `,
})
export class Example {}
```

<!-- ::end:only -->

## Composition

Use the following composition to build a `Carousel`:

```text
Carousel
├── CarouselContent
│   ├── CarouselItem
│   └── CarouselItem
├── CarouselPrevious
└── CarouselNext
```

## Sizes

To set the size of the items, give the `<CarouselItem />` a `flexBasis` through `sx`.

<!-- ::preview item="carousel-size" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

```tsx
// 33% of the carousel width.
const third = css({ flexBasis: "calc(100% / 3)" })

<Carousel>
  <CarouselContent>
    <CarouselItem sx={third}>...</CarouselItem>
    <CarouselItem sx={third}>...</CarouselItem>
    <CarouselItem sx={third}>...</CarouselItem>
  </CarouselContent>
</Carousel>
```

```tsx
// 50% on small screens and 33% on larger screens.
const item = css({
  flexBasis: { [breakpoint.md]: "50%", [breakpoint.lg]: "calc(100% / 3)" },
})
```

## Spacing

To set the spacing between the items, give the `<CarouselItem />` a `paddingLeft` and the
`<CarouselContent />` the same negative `marginLeft`.

<!-- ::preview item="carousel-spacing" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

```tsx
const content = css({ marginLeft: `calc(${space[2]} * -1)` })
const item = css({ paddingLeft: space[2] })

<Carousel>
  <CarouselContent sx={content}>
    <CarouselItem sx={item}>...</CarouselItem>
    <CarouselItem sx={item}>...</CarouselItem>
    <CarouselItem sx={item}>...</CarouselItem>
  </CarouselContent>
</Carousel>
```

## Orientation

Use the `orientation` prop to set the orientation of the carousel.

<!-- ::preview item="carousel-orientation" height="420" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

```tsx
<Carousel orientation="vertical | horizontal">
  <CarouselContent>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
  </CarouselContent>
</Carousel>
```

## Options

You can pass options to the carousel using the `opts` prop. See the
[Embla Carousel docs](https://www.embla-carousel.com/docs/api/options) for more information.

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
<Carousel
  opts={{
    align: "start",
    loop: true,
  }}
>
  <CarouselContent>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
  </CarouselContent>
</Carousel>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<template>
  <Carousel :opts="{ align: 'start', loop: true }">
    <CarouselContent>
      <CarouselItem>...</CarouselItem>
      <CarouselItem>...</CarouselItem>
      <CarouselItem>...</CarouselItem>
    </CarouselContent>
  </Carousel>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<Carousel opts={{ align: "start", loop: true }}>
  <CarouselContent>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
  </CarouselContent>
</Carousel>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
<Carousel opts={{ align: "start", loop: true }}>
  <CarouselContent>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
  </CarouselContent>
</Carousel>
```

<!-- ::end:only -->

## API

Use a state and the `setApi` prop to get an instance of the carousel API.

<!-- ::preview item="carousel-api" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
import { type CarouselApi } from "@/components/ui/carousel"

export function Example() {
  const [api, setApi] = React.useState<CarouselApi>()
  const [current, setCurrent] = React.useState(0)
  const [count, setCount] = React.useState(0)

  React.useEffect(() => {
    if (!api) {
      return
    }

    setCount(api.scrollSnapList().length)
    setCurrent(api.selectedScrollSnap() + 1)

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap() + 1)
    })
  }, [api])

  return (
    <Carousel setApi={setApi}>
      <CarouselContent>
        <CarouselItem>...</CarouselItem>
        <CarouselItem>...</CarouselItem>
        <CarouselItem>...</CarouselItem>
      </CarouselContent>
    </Carousel>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<script setup lang="ts">
import { ref } from "vue"

import { type CarouselApi } from "@/components/ui/carousel"

const current = ref(0)
const count = ref(0)

function setApi(api: CarouselApi) {
  count.value = api.scrollSnapList().length
  current.value = api.selectedScrollSnap() + 1
  api.on("select", () => {
    current.value = api.selectedScrollSnap() + 1
  })
}
</script>

<template>
  <Carousel :set-api="setApi">
    <CarouselContent>
      <CarouselItem>...</CarouselItem>
      <CarouselItem>...</CarouselItem>
      <CarouselItem>...</CarouselItem>
    </CarouselContent>
  </Carousel>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<script lang="ts">
  import { type CarouselApi } from "@/components/ui/carousel"

  let current = $state(0)
  let count = $state(0)

  function setApi(api: CarouselApi) {
    count = api.scrollSnapList().length
    current = api.selectedScrollSnap() + 1
    api.on("select", () => {
      current = api.selectedScrollSnap() + 1
    })
  }
</script>

<Carousel {setApi}>
  <CarouselContent>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
  </CarouselContent>
</Carousel>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
import { createSignal } from "solid-js"
import { CarouselApi } from "@/components/ui/carousel"

export function Example() {
  const [current, setCurrent] = createSignal(0)
  const [count, setCount] = createSignal(0)

  function setApi(api: CarouselApi) {
    setCount(api.scrollSnapList().length)
    setCurrent(api.selectedScrollSnap() + 1)
    api.on("select", () => {
      setCurrent(api.selectedScrollSnap() + 1)
    })
  }

  return (
    <Carousel setApi={setApi}>
      <CarouselContent>
        <CarouselItem>...</CarouselItem>
        <CarouselItem>...</CarouselItem>
        <CarouselItem>...</CarouselItem>
      </CarouselContent>
    </Carousel>
  )
}
```

<!-- ::end:only -->

## Events

You can listen to events using the api instance from `setApi`.

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
import { type CarouselApi } from "@/components/ui/carousel"

export function Example() {
  const [api, setApi] = React.useState<CarouselApi>()

  React.useEffect(() => {
    if (!api) {
      return
    }

    api.on("select", () => {
      // Do something on select.
    })
  }, [api])

  return (
    <Carousel setApi={setApi}>
      <CarouselContent>
        <CarouselItem>...</CarouselItem>
        <CarouselItem>...</CarouselItem>
        <CarouselItem>...</CarouselItem>
      </CarouselContent>
    </Carousel>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<script setup lang="ts">
import { type CarouselApi } from "@/components/ui/carousel"

function setApi(api: CarouselApi) {
  api.on("select", () => {
    // Do something on select.
  })
}
</script>

<template>
  <Carousel :set-api="setApi">
    <CarouselContent>
      <CarouselItem>...</CarouselItem>
      <CarouselItem>...</CarouselItem>
      <CarouselItem>...</CarouselItem>
    </CarouselContent>
  </Carousel>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<script lang="ts">
  import { type CarouselApi } from "@/components/ui/carousel"

  function setApi(api: CarouselApi) {
    api.on("select", () => {
      // Do something on select.
    })
  }
</script>

<Carousel {setApi}>
  <CarouselContent>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
    <CarouselItem>...</CarouselItem>
  </CarouselContent>
</Carousel>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
import { CarouselApi } from "@/components/ui/carousel"

export function Example() {
  function setApi(api: CarouselApi) {
    api.on("select", () => {
      // Do something on select.
    })
  }

  return (
    <Carousel setApi={setApi}>
      <CarouselContent>
        <CarouselItem>...</CarouselItem>
        <CarouselItem>...</CarouselItem>
        <CarouselItem>...</CarouselItem>
      </CarouselContent>
    </Carousel>
  )
}
```

<!-- ::end:only -->

See the [Embla Carousel docs](https://www.embla-carousel.com/docs/api/events) for more information on using events.

## Plugins

You can use the `plugins` prop to add plugins to the carousel.

<!-- ::start:only react/kirana -->

This variant has no `plugins`: it plays by itself with `autoplay`.

```tsx
export function Example() {
  return (
    <Carousel autoplay={{ delay: 2000, stopOnInteraction: true }}>
      // ...
    </Carousel>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only react/base,react/aria,react/uisdk -->

```ts
import Autoplay from "embla-carousel-autoplay"

export function Example() {
  return (
    <Carousel
      plugins={[
        Autoplay({
          delay: 2000,
        }),
      ]}
    >
      // ...
    </Carousel>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana -->

This variant has no `:plugins`: it plays by itself with `:autoplay`.

```vue
<template>
  <Carousel :autoplay="{ delay: 2000, stopOnInteraction: true }">
    <!-- ... -->
  </Carousel>
</template>
```

<!-- ::end:only -->

<!-- ::start:only vue/ark,vue/reka,vue/uisdk -->

```vue
<script setup lang="ts">
import Autoplay from "embla-carousel-autoplay"

const plugin = Autoplay({ delay: 2000 })
</script>

<template>
  <Carousel :plugins="[plugin]">
    <!-- ... -->
  </Carousel>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana -->

This variant has no `plugins`: it plays by itself with `autoplay`.

```svelte
<Carousel autoplay={{ delay: 2000, stopOnInteraction: true }}>
  <!-- ... -->
</Carousel>
```

<!-- ::end:only -->

<!-- ::start:only svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<script lang="ts">
  import Autoplay from "embla-carousel-autoplay"

  const plugin = Autoplay({ delay: 2000 })
</script>

<Carousel plugins={[plugin]}>
  <!-- ... -->
</Carousel>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana -->

This variant has no `plugins`: it plays by itself with `autoplay`.

```tsx
export function Example() {
  return <Carousel autoplay={{ delay: 2000, stopOnInteraction: true }} />
}
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana -->

This variant has no `[plugins]`: it plays by itself with `[autoplay]`.

```html
<div kuiCarousel [autoplay]="{ delay: 2000, stopOnInteraction: true }">
  <!-- ... -->
</div>
```

<!-- ::end:only -->

<!-- ::start:only solid/ark,solid/uisdk -->

```tsx
import Autoplay from "embla-carousel-autoplay"

export function Example() {
  const plugin = Autoplay({ delay: 2000 })

  return <Carousel plugins={[plugin]} />
}
```

<!-- ::end:only -->

<!-- ::preview item="carousel-plugin" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl).

<!-- ::preview item="carousel-rtl" height="512" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

## API Reference

See the [Embla Carousel docs](https://www.embla-carousel.com/docs/api) for more information on props and plugins.

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.

<!-- ::start:only angular/ng -->

Angular's is on Embla's core (`embla-carousel`), as React's is on its binding: `opts`, `plugins`, `orientation`, and `setApi`, which gives the Embla instance.

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

### Labels

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk -->

The words Carousel writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part               | Prop                   | Default            | Labels key          |
| ------------------ | ---------------------- | ------------------ | ------------------- |
| `Carousel`         | `aria-roledescription` | `"carousel"`       | `carousel.carousel` |
| `CarouselItem`     | `aria-roledescription` | `"slide"`          | `carousel.slide`    |
| `CarouselPrevious` | `label`                | `"Previous slide"` | `carousel.previous` |
| `CarouselNext`     | `label`                | `"Next slide"`     | `carousel.next`     |

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

The words Carousel writes itself are inputs, and `aria-roledescription` an attribute, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part                  | Input                  | Default            | Labels key          |
| --------------------- | ---------------------- | ------------------ | ------------------- |
| `kuiCarousel`         | `aria-roledescription` | `"carousel"`       | `carousel.carousel` |
| `kuiCarouselItem`     | `aria-roledescription` | `"slide"`          | `carousel.slide`    |
| `kuiCarouselPrevious` | `label`                | `"Previous slide"` | `carousel.previous` |
| `kuiCarouselNext`     | `label`                | `"Next slide"`     | `carousel.next`     |

<!-- ::end:only -->
