---
title: Control from outside
description: Hold a component's value, read the state a part hands you, or call its actions, so code outside its parts can follow it and move it.
section: primitives
order: 5.5
keywords:
  [
    controlled,
    uncontrolled,
    actionsRef,
    actions,
    render,
    state,
    slot,
    snippet,
    exportAs,
    carousel,
    resizable,
    message scroller,
    imperative,
  ]
---

# Control from outside

A component holds its own state, and a person moves it with its parts: a carousel's Next, a
panel's handle. Sometimes your own code has to follow it or move it too: a "2 of 5" beside the
slides, a button elsewhere on the page that folds a sidebar, a command palette whose highlight
follows something else. There are three ways to do it.

## The three ways

| Way                                                                 | What you get                                                       | Use it when                                                                     | Where                                                   |
| ------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------- | ------------------------------------------------------- |
| [Hold the value](#hold-the-value)                                   | The value lives in your state; the component asks you to change it | Your app needs the value elsewhere, sets it from elsewhere, or refuses a change | Every value a component holds                           |
| [Read the state a part hands you](#read-the-state-a-part-hands-you) | What the part is now, to draw from, beside its parts               | You only draw something from it (a counter, a label, a button of your own)      | Every part's state attributes; Carousel's root has more |
| [Call its actions](#call-its-actions)                               | Methods that move the component: go to a slide, fold a panel       | You need it to do something that is not a value you hold                        | Carousel, Message Scroller, Resizable                   |

Start with the first two. Actions are for the three components that move in ways a single value
does not say.

| You want to                                               | Use                                                                          |
| --------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Keep the open tab in the address                          | Hold the value: Tabs' `value` with `onValueChange`                           |
| Show "2 of 5" beside a carousel's slides                  | The root's state (`index`, `count`)                                          |
| Keep a command palette's highlight in step with a preview | Hold the value: Command's `highlightedValue` with `onHighlightedValueChange` |
| Fold a sidebar from a button in the toolbar               | Resizable's actions: `collapse("side")`, `expand("side")`                    |
| Save the panels' sizes and give them back next time       | `onLayoutChange` to save, `defaultLayout` to give them back                  |
| Go to a message when a search result is chosen            | Message Scroller's actions: `scrollToItem(id)`                               |

## Hold the value

A value is the component's own when you give its default (`defaultIndex`), and yours when you give
the value itself (`index`) with its change callback. Once it is yours, the keys, the pointer and
the parts only ask: the callback is told, and the component shows what you give back.

```tsx
import { useState } from "react"
import { Carousel } from "@kirana-ui/react/carousel"

const slides = ["Mountains", "Lakes", "Forests"]

export function Controlled() {
  const [index, setIndex] = useState(0)

  return (
    <>
      <Carousel.Root index={index} onIndexChange={(next) => setIndex(next)}>
        <Carousel.Viewport>
          {slides.map((slide) => (
            <Carousel.Item key={slide}>{slide}</Carousel.Item>
          ))}
        </Carousel.Viewport>
      </Carousel.Root>
      <p>Slide {index + 1}</p>
      <button type="button" onClick={() => setIndex(0)}>
        Back to the first
      </button>
    </>
  )
}
```

Every change callback of a value is `(value, details)`: `details.reason` says why it changed,
`details.source` what made it (a mouse, a key, an agent), and `details.cancel()` keeps the value
as it was. Each framework holds a value in its own way:

| Framework | Holding Carousel's `index`             |
| --------- | -------------------------------------- |
| React     | `index={index}` with `onIndexChange`   |
| Vue       | `v-model:index="index"`                |
| Svelte    | `bind:index`                           |
| Solid     | `index={index()}` with `onIndexChange` |
| Angular   | `[(index)]="index"`, with a signal     |

The other values pair the same way (`open` and `defaultOpen`, `value` and `defaultValue`, a
command palette's `highlightedValue` and `defaultHighlightedValue`), and each component's page
under [Components](/docs/primitives/components) lists its own.

Resizable has no layout to hold. It begins at `defaultLayout`, tells each change to
`onLayoutChange` by each panel's `id`, and its actions move it (below).

## Read the state a part hands you

A part's state is what its `data-*` attributes say, camel-cased: `data-open` is `open`,
`data-side="bottom"` is `side === "bottom"`, and a state that does not hold is absent. Carousel's
root gives more beside them: where it is (`index`, `count`, `atStart`, `atEnd`, `playing`).

On React, Svelte and Solid it comes with the element you draw for the part: spread the props you
are handed on it.

```tsx
import { Carousel } from "@kirana-ui/react/carousel"

const slides = ["Mountains", "Lakes", "Forests"]

export function Counter() {
  return (
    <Carousel.Root
      render={(props, state) => (
        <div {...props}>
          <Carousel.Viewport>
            {slides.map((slide) => (
              <Carousel.Item key={slide}>{slide}</Carousel.Item>
            ))}
          </Carousel.Viewport>
          <p>
            {state.index + 1} of {state.count}
          </p>
        </div>
      )}
    />
  )
}
```

| Framework | How a part hands its state                                                                                                |
| --------- | ------------------------------------------------------------------------------------------------------------------------- |
| React     | A function `render`: `render={(props, state) => <div {...props}>…</div>}`                                                 |
| Vue       | Its default slot: `v-slot="{ state }"`                                                                                    |
| Svelte    | Its `child` snippet: `{#snippet child({ props, state })}<div {...props}>…</div>{/snippet}`                                |
| Solid     | A function `render`, given two accessors: `render={(props, state) => <div {...props()}>…</div>}`, read as `state().index` |
| Angular   | The directive's `state()` signal, through its `exportAs`: `#carousel="kpCarousel"`, then `carousel.state().index`         |

The state is for drawing. It is read, never written: to change what it says, hold the value or
call an action.

> [!NOTE] Angular's `state()`
> On Angular, these parts give `state()`, and any other part says its state in its `data-*`
> attributes alone: `kpCarousel`, `kpColorPickerSwatchTrigger`, `kpEditable`, `kpFileUpload`,
> `kpFileUploadDropzone`, `kpMessageScroller`, `kpPasswordInput`, `kpPasswordInputToggle`,
> `kpPasswordInputIndicator`, `kpRating`, `kpRatingItem`, `kpSteps`, `kpStepsItem`,
> `kpStepsTrigger`, `kpStepsIndicator`, `kpTagsInput`, `kpTagsInputItem`, `kpTourNext`,
> `kpTreeItem`, `kpTreeItemRow` and `kpTreeItemIndicator`. Since a template variable reaches
> anywhere in its template, Angular can draw from it outside the root.

## Call its actions

Carousel, Message Scroller and Resizable can be moved from outside their parts. Each root takes
`actionsRef`: an object of yours whose `current` the component fills with its actions while it
is in the page, and sets back to `null` when it leaves.

```tsx
import { useRef } from "react"
import { Carousel } from "@kirana-ui/react/carousel"
import type { CarouselActions } from "@kirana-ui/react"

const slides = ["Mountains", "Lakes", "Forests"]

export function WithActions() {
  const actions = useRef<CarouselActions | null>(null)

  return (
    <>
      <Carousel.Root actionsRef={actions}>
        <Carousel.Viewport>
          {slides.map((slide) => (
            <Carousel.Item key={slide}>{slide}</Carousel.Item>
          ))}
        </Carousel.Viewport>
      </Carousel.Root>
      <button type="button" onClick={() => actions.current?.goTo(0)}>
        Back to the first
      </button>
    </>
  )
}
```

- **Read `current` when you use it**, in a handler or an effect, never while drawing: it is
  `null` until the component is in the page.
- **An action's change is told as a person's is.** It reaches the component's own callbacks, with
  `details.reason === "imperative-action"`.
- **The types are exported by the package root**: `CarouselActions`, `MessageScrollerActions` and
  `ResizableActions` from `@kirana-ui/react`, and the same from each framework's package.

| Framework | The object, and where it goes                                                                                                                                               |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| React     | `const actions = useRef<CarouselActions \| null>(null)`, given as `actionsRef={actions}`                                                                                    |
| Vue       | `const actions: { current: CarouselActions \| null } = { current: null }`, given as `:actions-ref="actions"`                                                                |
| Svelte    | `const actions: { current: CarouselActions \| null } = { current: null }`, given as `actionsRef={actions}`                                                                  |
| Solid     | `const actions: { current: CarouselActions \| null } = { current: null }`, given as `actionsRef={actions}`                                                                  |
| Angular   | The same object as a field of the component, given as `[actionsRef]="actions"`; or the root directive's `controller`, through its `exportAs`: `carousel.controller.goTo(2)` |

### What each one offers

`actionsRef` goes on the root: `Carousel.Root`, `MessageScroller.Root` and `Resizable.Group`
(on Angular, `kpCarousel`, `kpMessageScroller` and `kpResizableGroup`).

| Component                                                        | Action                        | What it does                                                                                                                 |
| ---------------------------------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| [Carousel](/docs/primitives/components/carousel)                 | `goTo(index: number)`         | Goes to a slide, from 0, as a slide's button does                                                                            |
|                                                                  | `goToNext()`                  | Goes on a slide, as `Next` does: from the end, round to the first with `loop`                                                |
|                                                                  | `goToPrevious()`              | Goes back a slide, as `Previous` does                                                                                        |
|                                                                  | `play()`, `stop()`            | Starts or stops it playing, with `autoplay`, when you do not hold `playing` (when you do, change `playing`)                  |
| [Message Scroller](/docs/primitives/components/message-scroller) | `scrollToItem(value: string)` | Brings the item of that `value` to the top of the view, and stops following; returns `false` when no item in the page has it |
|                                                                  | `scrollToTop()`               | Goes to the first message, and stops following                                                                               |
|                                                                  | `scrollToBottom()`            | Goes to the newest message, and follows what comes after unless `follow` is off                                              |
| [Resizable](/docs/primitives/components/resizable)               | `collapse(id: string)`        | Folds a collapsible panel to its `collapsedSize`                                                                             |
|                                                                  | `expand(id: string)`          | Opens a folded panel to the size it had, or to its `minSize`                                                                 |
|                                                                  | `resize(id: string, size)`    | Gives a panel a size (`25`, `"240px"`), within its `minSize` and `maxSize`                                                   |
|                                                                  | `isCollapsed(id: string)`     | Whether a collapsible panel is folded                                                                                        |
|                                                                  | `getLayout()`                 | Each panel's share by its `id`, in hundredths of the group                                                                   |
|                                                                  | `setLayout(layout)`           | Gives the panels it names those shares and scales them all to sum to 100, holding none to its limits                         |

Message Scroller fills `current` while its viewport is in the page. A panel is named by its `id`,
so a sidebar that folds from a toolbar button reads:

```tsx
import { useRef } from "react"
import { Resizable } from "@kirana-ui/react/resizable"
import type { ResizableActions } from "@kirana-ui/react"

export function Panels() {
  const actions = useRef<ResizableActions | null>(null)

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (actions.current?.isCollapsed("side"))
            actions.current.expand("side")
          else actions.current?.collapse("side")
        }}
      >
        Toggle the sidebar
      </button>
      <Resizable.Group actionsRef={actions}>
        <Resizable.Panel id="side" collapsible />
        <Resizable.Handle />
        <Resizable.Panel id="main" />
      </Resizable.Group>
    </>
  )
}
```

## One example on every framework

A gallery that uses two of the three ways: the root's state draws "1 of 3" beside the slides, and
a button outside the carousel calls `goTo(0)`. On Angular the counter can sit outside the root
too, since `state()` is reached through a template variable.

<!-- ::start:tabs -->

### React

```tsx title="Gallery.tsx"
import { useRef } from "react"
import { Carousel } from "@kirana-ui/react/carousel"
import type { CarouselActions } from "@kirana-ui/react"

const slides = ["Mountains", "Lakes", "Forests"]

export function Gallery() {
  const actions = useRef<CarouselActions | null>(null)

  return (
    <>
      <Carousel.Root
        aria-label="Gallery"
        actionsRef={actions}
        render={(props, state) => (
          <div {...props}>
            <Carousel.Viewport className="viewport">
              {slides.map((slide) => (
                <Carousel.Item key={slide}>{slide}</Carousel.Item>
              ))}
            </Carousel.Viewport>
            <Carousel.Previous>Previous</Carousel.Previous>
            <Carousel.Next>Next</Carousel.Next>
            <p>
              {state.index + 1} of {state.count}
            </p>
          </div>
        )}
      />
      <button type="button" onClick={() => actions.current?.goTo(0)}>
        Back to the first
      </button>
    </>
  )
}
```

### Vue

```vue title="Gallery.vue"
<script setup lang="ts">
import { Carousel } from "@kirana-ui/vue/carousel"
import type { CarouselActions } from "@kirana-ui/vue"

const slides = ["Mountains", "Lakes", "Forests"]
const actions: { current: CarouselActions | null } = { current: null }
</script>

<template>
  <Carousel.Root aria-label="Gallery" :actions-ref="actions" v-slot="{ state }">
    <Carousel.Viewport class="viewport">
      <Carousel.Item v-for="slide in slides" :key="slide">{{
        slide
      }}</Carousel.Item>
    </Carousel.Viewport>
    <Carousel.Previous>Previous</Carousel.Previous>
    <Carousel.Next>Next</Carousel.Next>
    <p>{{ state.index + 1 }} of {{ state.count }}</p>
  </Carousel.Root>
  <button type="button" @click="actions.current?.goTo(0)">
    Back to the first
  </button>
</template>
```

### Svelte

```svelte title="Gallery.svelte"
<script lang="ts">
  import { Carousel } from "@kirana-ui/svelte/carousel"
  import type { CarouselActions } from "@kirana-ui/svelte"

  const slides = ["Mountains", "Lakes", "Forests"]
  const actions: { current: CarouselActions | null } = { current: null }
</script>

<Carousel.Root aria-label="Gallery" actionsRef={actions}>
  {#snippet child({ props, state })}
    <div {...props}>
      <Carousel.Viewport class="viewport">
        {#each slides as slide (slide)}
          <Carousel.Item>{slide}</Carousel.Item>
        {/each}
      </Carousel.Viewport>
      <Carousel.Previous>Previous</Carousel.Previous>
      <Carousel.Next>Next</Carousel.Next>
      <p>{state.index + 1} of {state.count}</p>
    </div>
  {/snippet}
</Carousel.Root>
<button type="button" onclick={() => actions.current?.goTo(0)}>Back to the first</button>
```

### Solid

```tsx title="Gallery.tsx"
import { For } from "solid-js"
import { Carousel } from "@kirana-ui/solid/carousel"
import type { CarouselActions } from "@kirana-ui/solid"

const slides = ["Mountains", "Lakes", "Forests"]

export function Gallery() {
  const actions: { current: CarouselActions | null } = { current: null }

  return (
    <>
      <Carousel.Root
        aria-label="Gallery"
        actionsRef={actions}
        render={(props, state) => (
          <div {...props()}>
            <Carousel.Viewport class="viewport">
              <For each={slides}>
                {(slide) => <Carousel.Item>{slide}</Carousel.Item>}
              </For>
            </Carousel.Viewport>
            <Carousel.Previous>Previous</Carousel.Previous>
            <Carousel.Next>Next</Carousel.Next>
            <p>
              {state().index + 1} of {state().count}
            </p>
          </div>
        )}
      />
      <button type="button" onClick={() => actions.current?.goTo(0)}>
        Back to the first
      </button>
    </>
  )
}
```

### Angular

```ts title="gallery.ts"
import { Component } from "@angular/core"
import {
  KpCarousel,
  KpCarouselItem,
  KpCarouselNext,
  KpCarouselPrevious,
  KpCarouselViewport,
  type CarouselActions,
} from "@kirana-ui/angular"

@Component({
  selector: "app-gallery",
  imports: [
    KpCarousel,
    KpCarouselViewport,
    KpCarouselItem,
    KpCarouselPrevious,
    KpCarouselNext,
  ],
  template: `
    <div
      kpCarousel
      #carousel="kpCarousel"
      aria-label="Gallery"
      [actionsRef]="actions"
    >
      <div kpCarouselViewport class="viewport">
        @for (slide of slides; track slide) {
          <div kpCarouselItem>{{ slide }}</div>
        }
      </div>
      <button type="button" kpCarouselPrevious>Previous</button>
      <button type="button" kpCarouselNext>Next</button>
    </div>
    <p>{{ carousel.state().index + 1 }} of {{ carousel.state().count }}</p>
    <button type="button" (click)="actions.current?.goTo(0)">
      Back to the first
    </button>
  `,
})
export class Gallery {
  slides = ["Mountains", "Lakes", "Forests"]
  actions: { current: CarouselActions | null } = { current: null }
}
```

On Angular, `carousel.controller.goTo(0)` in the template does the same with no field.

<!-- ::end:tabs -->

Press Next and the counter reads "2 of 3"; press "Back to the first" and it reads "1 of 3" again.
The viewport scrolls, so give it the styles of a row that snaps (see the
[Carousel](/docs/primitives/components/carousel) page). Custom elements write a prop and a change
the way [Custom elements](/docs/primitives/custom-elements) shows.

## Next

| Page                                      | What it adds                                                    |
| ----------------------------------------- | --------------------------------------------------------------- |
| [Frameworks](/docs/primitives/frameworks) | How each framework writes a part, a prop and a change           |
| [Components](/docs/primitives/components) | Every component's values, parts, state attributes and actions   |
| [The agent bridge](/docs/ai/agent-bridge) | An agent moving the same components, told with `details.source` |
