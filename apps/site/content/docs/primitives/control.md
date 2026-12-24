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
    dialog,
    select,
    imperative,
    subscribe,
    handle,
    validate,
    menu,
    popover,
    tooltip,
    form,
    reason,
    dismissal,
  ]
---

# Control from outside

A component holds its own state, and a person moves it with its parts: a carousel's Next, a
panel's handle. Sometimes your own code has to follow it or move it too: a "2 of 5" beside the
slides, a button elsewhere on the page that folds a sidebar, a shortcut that opens a dialog, a
command palette whose highlight follows something else. There are three ways to do it.

## The three ways

| Way                                                                 | What you get                                                                     | Use it when                                                                         | Where                                                                                                                                             |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Hold the value](#hold-the-value)                                   | The value lives in your state; the component asks you to change it, and says why | Your app needs the value elsewhere, sets it from elsewhere, or refuses a change     | Every value a component holds                                                                                                                     |
| [Read the state a part hands you](#read-the-state-a-part-hands-you) | What the part is now, to draw from, beside its parts                             | You only draw something from it (a counter, a label, a button of your own)          | Every part's state attributes; Carousel's and Message Scroller's roots have more                                                                  |
| [Call its actions](#call-its-actions)                               | A handle: methods that move the component, and its state to read and follow      | You need it to do something that is not a value you hold, or to follow it from afar | What opens (a dialog, a menu, a tooltip, a list), Carousel, Field, Form, Message Scroller, Resizable: [each one's actions](#what-each-one-offers) |

Start with the first two. Actions are for what a value you hold does not say (a slide to go to, a
panel to fold, a form to check before its next page), and for opening a dialog, a menu or a list
from code that does not hold its `open`.

| You want to                                               | Use                                                                                                        |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Keep the open tab in the address                          | Hold the value: Tabs' `value` with `onValueChange`                                                         |
| Ask "Discard changes?" when a dialog is dismissed         | `onOpenChange`: `isDismissal(details.reason)`, then `details.cancel()`                                     |
| Show "2 of 5" beside a carousel's slides                  | The root's state (`index`, `count`)                                                                        |
| Keep a command palette's highlight in step with a preview | Hold the value: Command's, Combobox's or Autocomplete's `highlightedValue` with `onHighlightedValueChange` |
| Open a search dialog from a keyboard shortcut             | Dialog's actions: `open()`                                                                                 |
| Say "Copied" beside a button once it has copied           | Tooltip's actions: `open()`, then `close()`                                                                |
| Check a page of a long form before showing the next       | Form's actions: `validate()`                                                                               |
| Open a context menu from a button                         | Context Menu's actions: `open({ x, y })`                                                                   |
| Fold a sidebar from a button in the toolbar               | Resizable's actions: `collapse("side")`, `expand("side")`                                                  |
| Save the panels' sizes and give them back next time       | `onLayoutChange` to save, `defaultLayout` to give them back                                                |
| Go to a message when a search result is chosen            | Message Scroller's actions: `scrollToItem(id)`                                                             |
| Draw a counter outside the carousel, on any framework     | The handle's `state()`, followed with `subscribe(listener)`                                                |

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
command palette's, a combobox's or an autocomplete's `highlightedValue` and
`defaultHighlightedValue`, told `null` when no item is highlighted), and each component's page under
[Components](/docs/primitives/components) lists its own.

Resizable has no layout to hold. It begins at `defaultLayout`, tells each change to
`onLayoutChange` by each panel's `id`, and its actions move it (below).

### Why it changed

`details.reason` is one of the reasons its callback is told, and it is typed with them: a
dialog's `onOpenChange` is given `ChangeDetails<DialogOpenChangeReason>`, which is
`"trigger-press" | "close-press" | "escape-key" | "outside-press" | "imperative-action"`. Each
callback's reasons are a type of the package root, named for the component and the callback
(`DialogOpenChangeReason`, `SelectValueChangeReason`, `TabsValueChangeReason`). Compare
`details.reason` with those: a reason the callback is never told is a type error.

`isDismissal(details.reason)` says whether a person put something away (Escape, a press
outside, focus leaving, a swipe) rather than chose something in it (a Close button, an item, the
trigger pressed again). It is how a dialog asks before Escape or a press outside loses what was
typed, while its Done button closes it at once:

```tsx
import { useState } from "react"
import { isDismissal } from "@kirana-ui/react"
import { Dialog } from "@kirana-ui/react/dialog"

export function Note() {
  const [text, setText] = useState("")

  return (
    <Dialog.Root
      onOpenChange={(open, details) => {
        if (!open && isDismissal(details.reason) && text !== "") {
          if (!window.confirm("Discard the note?")) details.cancel()
        }
      }}
    >
      <Dialog.Trigger>Write a note</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Popup>
          <Dialog.Title>Note</Dialog.Title>
          <textarea
            aria-label="Note"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <Dialog.Close>Done</Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
```

| Type                          | What it is                                                                                                                                                                         |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ChangeDetails<Reason>`       | What a callback is given beside the value: `reason`, `event`, `source`, and `cancel()` to keep the value as it was                                                                 |
| `ChangeNotice<Reason>`        | What a callback is told of a change it cannot refuse, made already or waited on by nothing (`onValueCommitted`, `onAtBottomChange`, a panel's `onResize`): `cancel()` does nothing |
| `<Component><Callback>Reason` | The reasons one callback is told: `DialogOpenChangeReason`, `ComboboxHighlightedValueChangeReason`                                                                                 |
| `isDismissal(reason)`         | Whether the reason is `"escape-key"`, `"outside-press"`, `"focus-out"` or `"swipe"`                                                                                                |

A handler typed `(value, details: ChangeDetails)` fits every callback, so one handler can be
shared by several components. Every reason, with what it means, is in the package's `llms.txt`
("Reasons"), and in `@kirana-ui/vocabulary` as data: each part's `callbacks`, and the `reasons`.

## Read the state a part hands you

A part's state is what its `data-*` attributes say, camel-cased: `data-open` is `open`,
`data-side="bottom"` is `side === "bottom"`, and a state that does not hold is absent. Carousel's
root gives more beside them: where it is (`index`, `count`, `atStart`, `atEnd`, `playing`), and
whether Previous and Next have somewhere to go (`canPrevious`, `canNext`: always with `loop`).
Message Scroller's root gives where the reader is (`currentItem`, `itemsInView`).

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
> attributes alone: `kpCarousel`, `kpColorPickerSwatchTrigger`, `kpDataGridRow`,
> `kpDataGridColumnHeader`, `kpDataGridSelectAll`, `kpDataGridSelectRow`, `kpEditable`,
> `kpFileUpload`, `kpFileUploadDropzone`, `kpMessageScroller`, `kpPasswordInput`,
> `kpPasswordInputToggle`, `kpPasswordInputIndicator`, `kpRating`, `kpRatingItem`, `kpSteps`,
> `kpStepsItem`, `kpStepsTrigger`, `kpStepsIndicator`, `kpTagsInput`, `kpTagsInputItem`,
> `kpTourNext`, `kpTreeItem`, `kpTreeItemRow` and `kpTreeItemIndicator`. Since a template
> variable reaches anywhere in its template, Angular can draw from it outside the root.

## Call its actions

Some components can be moved and followed from outside their parts: everything that opens, and
Carousel, Field, Form, Message Scroller and Resizable. Each root takes `actionsRef`: an object of
yours whose `current` the component fills with its handle while it is in the page, and sets back
to `null` when it leaves. The handle holds the component's actions, its `state()` and
`subscribe(listener)`.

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
  `details.reason === "imperative-action"`, and a callback may refuse it there. A field's or a
  form's `validate()` changes no value, so no callback is told.
- **The types are exported by the package root**, one per kind of handle, named in the tables
  below: `CarouselActions` and `CarouselState` from `@kirana-ui/react`, and the same from each
  framework's package.

| Framework | The object, and where it goes                                                                                                                                                                                               |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| React     | `const actions = useRef<CarouselActions \| null>(null)`, given as `actionsRef={actions}`                                                                                                                                    |
| Vue       | `const actions: { current: CarouselActions \| null } = { current: null }`, given as `:actions-ref="actions"`                                                                                                                |
| Svelte    | `const actions: { current: CarouselActions \| null } = { current: null }`, given as `actionsRef={actions}`                                                                                                                  |
| Solid     | `const actions: { current: CarouselActions \| null } = { current: null }`, given as `actionsRef={actions}`                                                                                                                  |
| Angular   | The same object as a field of the component, given as `[actionsRef]="actions"`; for Carousel, Message Scroller and Resizable, also the root directive's `controller`, through its `exportAs`: `carousel.controller.goTo(2)` |

### What each one offers

`actionsRef` goes on the root: `Dialog.Root`, `Form`, `Resizable.Group`, a submenu's
`Menu.SubmenuRoot`; on Angular the root's directive, `kpDialog`, `kpForm`, `kpResizableGroup`,
`kpMenuSubmenuRoot`.

What opens, with `open()` and `close()`:

| Component                                                                                                                                            | `open()`                                                                                                                              | `close()`                                               |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| [Alert Dialog](/docs/primitives/components/alert-dialog), [Dialog](/docs/primitives/components/dialog), [Drawer](/docs/primitives/components/drawer) | As its trigger does                                                                                                                   | As a close button does                                  |
| [Popover](/docs/primitives/components/popover)                                                                                                       | As a press on its trigger does. One the pointer opened stays, as if pressed                                                           | As a close button does                                  |
| [Menu](/docs/primitives/components/menu), its submenus, a menu of a [Menubar](/docs/primitives/components/menubar)                                   | With focus on the menu. A submenu opens only while the menu around it is open                                                         | Choosing nothing. A submenu closes by itself            |
| [Context Menu](/docs/primitives/components/context-menu)                                                                                             | `open({ x, y })`: at that place in the viewport, or moved there. With no place, at the middle of its area                             | Choosing nothing                                        |
| [Select](/docs/primitives/components/select)                                                                                                         | Its list, as its trigger does                                                                                                         | Choosing nothing                                        |
| [Combobox](/docs/primitives/components/combobox)                                                                                                     | Its list, with focus in the input                                                                                                     | Choosing nothing: the input goes back to what is chosen |
| [Autocomplete](/docs/primitives/components/autocomplete)                                                                                             | Its list, with focus in the input                                                                                                     | With the text as typed                                  |
| [Tooltip](/docs/primitives/components/tooltip), [Hover Card](/docs/primitives/components/hover-card)                                                 | At its trigger with no wait. It stays until `close()`, Escape or a press on its trigger, or until the pointer has come to it and left | With no wait                                            |
| [Navigation Menu](/docs/primitives/components/navigation-menu)                                                                                       | `open(value)`: the content of the item of that `value`, in place of the one shown. Focus stays where it is                            | Whichever item's content is shown                       |

A disabled menu, combobox or autocomplete does not open.

What checks a value:

| Component                                  | Action            | What it does                                                                                                                                                                   |
| ------------------------------------------ | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Field](/docs/primitives/components/field) | `validate()`      | Checks the value now, whatever `validationMode` says, and shows what is wrong. Gives whether it is right, or a promise of it while the field's own `validate` is yet to answer |
| [Form](/docs/primitives/components/form)   | `validate(name?)` | The same for every field, or only those of one `name`. Nothing is sent and focus does not move                                                                                 |

The rest:

| Component                                                        | Action                        | What it does                                                                                                                 |
| ---------------------------------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| [Carousel](/docs/primitives/components/carousel)                 | `goTo(index: number)`         | Goes to a slide, from 0, as a slide's button does                                                                            |
|                                                                  | `goToNext()`                  | Goes on a slide, as `Next` does: from the end, round to the first with `loop`                                                |
|                                                                  | `goToPrevious()`              | Goes back a slide, as `Previous` does                                                                                        |
|                                                                  | `canNext()`, `canPrevious()`  | Whether `goToNext` or `goToPrevious` has somewhere to go: always with `loop`, else while not at the end or the start         |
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

A tooltip your code opened is yours until the pointer takes it: moving the mouse elsewhere does not
close it. So a button can say what it did:

```tsx
import { useRef } from "react"
import { Tooltip } from "@kirana-ui/react/tooltip"
import type { HoverPopupActions } from "@kirana-ui/react"

export function CopyLink() {
  const tooltip = useRef<HoverPopupActions | null>(null)

  async function copy() {
    await navigator.clipboard.writeText(location.href)
    tooltip.current?.open()
    setTimeout(() => tooltip.current?.close(), 1500)
  }

  return (
    <Tooltip.Root actionsRef={tooltip} disabled>
      <Tooltip.Trigger onClick={copy}>Copy link</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner sideOffset={6}>
          <Tooltip.Popup>Copied</Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}
```

`disabled` keeps the pointer and the keyboard from opening it, and not your code. A screen reader
is not told of a tooltip that opens by itself: where the words matter, say them in a live region or
a [toast](/docs/primitives/components/toast) too.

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

### Follow it

Every handle also has `state()`, what the component is now (the same object until something in it
changes), and `subscribe(listener)`, which calls `listener` with the state each time it changes,
a person's change as well as your own, and returns the stop. It is not called with the state the
component has when you subscribe: read `state()` for that. Follow a component this way rather than
copying what its callbacks say into state of your own, and call the stop when your code is done
with it.

| Component                    | What `state()` holds                                                                          | The types                                        |
| ---------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Alert Dialog, Dialog, Drawer | `open`                                                                                        | `DialogActions`, `DialogState`                   |
| Popover                      | `open`                                                                                        | `PopoverActions`, `PopoverState`                 |
| Menu, Context Menu           | `open`                                                                                        | `MenuActions`, `MenuState`                       |
| Tooltip, Hover Card          | `open`                                                                                        | `HoverPopupActions`, `HoverPopupState`           |
| Select                       | `open`, `value`, and with `multiple` the chosen `values`                                      | `SelectActions`, `SelectState`                   |
| Combobox                     | `open`, `value`, with `multiple` the chosen `values`, and `inputValue`, what its input says   | `ComboboxActions`, `ComboboxState`               |
| Autocomplete                 | `open`, and `value`, the text                                                                 | `AutocompleteActions`, `AutocompleteState`       |
| Navigation Menu              | `open`, and `value`, the item whose content is shown                                          | `NavigationMenuActions`, `NavigationMenuState`   |
| Field                        | `valid` (`null` until checked), `errors`, `touched`, `dirty`, `filled`, `focused`, `disabled` | `FieldActions`, `FieldState`                     |
| Form                         | `valid` (`null` until every field is checked), `errors` by field name, `touched`, `dirty`     | `FormActions`, `FormState`                       |
| Carousel                     | `index`, `count`, `atStart`, `atEnd`, `canPrevious`, `canNext`, `playing`                     | `CarouselActions`, `CarouselState`               |
| Message Scroller             | `currentItem`, `itemsInView`                                                                  | `MessageScrollerActions`, `MessageScrollerState` |
| Resizable                    | `sizes`, each panel's share in the page's order, and `layout`, each share by its panel's `id` | `ResizableActions`, `ResizableState`             |

So a counter can sit anywhere on the page, outside the carousel's root:

```tsx
import { useEffect, useRef, useState } from "react"
import { Carousel } from "@kirana-ui/react/carousel"
import type { CarouselActions, CarouselState } from "@kirana-ui/react"

const slides = ["Mountains", "Lakes", "Forests"]

export function Gallery() {
  const actions = useRef<CarouselActions | null>(null)
  const [at, setAt] = useState<CarouselState | null>(null)

  useEffect(() => {
    const handle = actions.current
    if (!handle) return
    setAt(handle.state())
    return handle.subscribe((state) => setAt(state))
  }, [])

  return (
    <>
      <p>{at && `${at.index + 1} of ${at.count}`}</p>
      <Carousel.Root actionsRef={actions}>
        <Carousel.Viewport>
          {slides.map((slide) => (
            <Carousel.Item key={slide}>{slide}</Carousel.Item>
          ))}
        </Carousel.Viewport>
      </Carousel.Root>
    </>
  )
}
```

The stop `subscribe` returns is the effect's cleanup, so the counter stops following when the
gallery leaves the page.

## One example on every framework

A gallery that uses two of the three ways: the root's state draws "1 of 3" beside the slides, and
a button outside the carousel calls `goTo(0)`. On Angular the counter can sit outside the root
too, since `state()` is reached through a template variable; on any framework, the handle's
`subscribe` can carry it there, as above.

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
<button type="button" onclick={() => actions.current?.goTo(0)}>
  Back to the first
</button>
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
