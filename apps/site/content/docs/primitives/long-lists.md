---
title: Long lists
description: Draw only the rows in view of a listbox, select, combobox or autocomplete with thousands of items, and keep the keys, typeahead and the chosen row working across all of them.
section: primitives
order: 5.7
keywords:
  [
    virtualized,
    virtualization,
    virtualizer,
    tanstack virtual,
    long list,
    thousands,
    windowing,
    listbox,
    select,
    combobox,
    autocomplete,
    command palette,
    scrollToIndex,
    ListCollection,
  ]
---

# Long lists

A list of ten thousand rows is slow to draw and slower to keep. A virtualizer draws the few rows in
view and moves them as the list scrolls. Listbox, Select, Combobox and Autocomplete take one: you
tell them about every row, drawn or not, and they move the keys through all of them.

## What the component needs

Give the root `virtualized`, a `ListCollection`, and each item its `index` among all the rows.

| `ListCollection`       | What it is                                                                |
| ---------------------- | ------------------------------------------------------------------------- |
| `count`                | How many rows there are, drawn or not                                     |
| `label(index)`         | A row's name, which typing matches; without it, typing finds nothing      |
| `disabled(index)`      | Whether a row is disabled: the arrows pass over it                        |
| `indexOf(value)`       | The place of a value, or -1: where the list opens on what is chosen       |
| `scrollToIndex(index)` | Brings a row into view: the virtualizer's own scroll, so the row is drawn |

With it, Home, End and the arrows move by place: a row that is not drawn is asked for with
`scrollToIndex`, and takes the highlight as it arrives. Each row says its place to assistive
technology (`aria-setsize`, `aria-posinset`), since the rows that are not drawn cannot be counted.

## A combobox of ten thousand

This one uses [TanStack Virtual](https://tanstack.com/virtual). The combobox filters nothing itself:
you filter from `onInputValueChange`, and the collection is what is left.

```tsx
import { useLayoutEffect, useMemo, useRef, useState } from "react"
import type { RefObject } from "react"
import { Combobox } from "@kirana-ui/react/combobox"
import { useVirtualizer } from "@tanstack/react-virtual"

const fruits = Array.from(
  { length: 10_000 },
  (_, index) => `Fruit ${index + 1}`
)

export function LongCombobox() {
  const [query, setQuery] = useState("")
  // How the open list brings a row into view.
  const scrollTo = useRef<(index: number) => void>(() => {})

  const shown = useMemo(() => {
    const text = query.trim().toLowerCase()
    return text
      ? fruits.filter((fruit) => fruit.toLowerCase().includes(text))
      : fruits
  }, [query])

  const collection = useMemo(
    () => ({
      count: shown.length,
      label: (index: number) => shown[index] ?? "",
      indexOf: (value: unknown) => shown.indexOf(value as string),
      scrollToIndex: (index: number) => scrollTo.current(index),
    }),
    [shown]
  )

  return (
    <Combobox.Root
      virtualized={collection}
      onInputValueChange={(value, details) =>
        // A chosen row's label fills the input: only typing filters.
        setQuery(details.reason === "input-change" ? value : "")
      }
    >
      <Combobox.Input placeholder="Search 10,000 fruits" />
      <Combobox.Portal>
        <Combobox.Positioner>
          <Combobox.Popup>
            <Combobox.List className="list">
              <Rows shown={shown} scrollTo={scrollTo} />
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}

// In the page while the list is: each opening starts a virtualizer of its own.
function Rows({
  shown,
  scrollTo,
}: {
  shown: string[]
  scrollTo: RefObject<(index: number) => void>
}) {
  const sizer = useRef<HTMLDivElement>(null)
  const virtualizer = useVirtualizer({
    count: shown.length,
    // The list around the rows is what scrolls.
    getScrollElement: () => sizer.current?.parentElement ?? null,
    estimateSize: () => 32,
  })

  useLayoutEffect(() => {
    scrollTo.current = (index) => virtualizer.scrollToIndex(index)
  }, [scrollTo, virtualizer])

  const rows = virtualizer.getVirtualItems()
  return (
    <div
      ref={sizer}
      style={{ position: "relative", height: virtualizer.getTotalSize() }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          transform: `translateY(${rows[0]?.start ?? 0}px)`,
        }}
      >
        {rows.map((row) => (
          <Combobox.Item
            // By place: a row keeps the place it had when it was first drawn.
            key={row.key}
            ref={virtualizer.measureElement}
            data-index={row.index}
            index={row.index}
            value={shown[row.index]}
          >
            {shown[row.index]}
          </Combobox.Item>
        ))}
      </div>
    </div>
  )
}
```

```css
.list {
  max-height: min(18rem, var(--available-height, 100dvh));
  overflow-y: auto;
}
```

The components built on it, each with a live demo, are the
[combobox](/docs/components/react/kirana/combobox), the
[select](/docs/components/react/kirana/select), the
[command menu](/docs/components/react/kirana/command) (a combobox whose list is always in the page)
and, without a primitive's collection, the [data table](/docs/components/react/kirana/data-table)
and the [message scroller](/docs/components/react/kirana/message-scroller).

## What to get right

| What                                  | Why                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The virtualizer lives inside the list | It mounts with the popup, so each opening starts at the top of a fresh list and asks for the chosen row. One kept from the last opening draws the rows it last showed, in a list that is not there                                                                                                                                                                                                                                              |
| The list's height has an end          | The positioner writes `--available-height` once the popup is placed. A `max-height` that reads only it has no limit for the first layout, and the virtualizer draws every row; give it a fallback                                                                                                                                                                                                                                               |
| Key the rows by place                 | A row keeps the `index` it had when it was first drawn. Keyed by its value, a row the filter keeps but moves answers to its old place, and the arrows lose the highlight: key it by its place (TanStack Virtual's `key`). On Vue, Svelte, Solid and Angular an item also keeps the `value` it was first given, so a place the filter gives to another value still answers for the old one: there, key a row by its place and its value together |
| Draw the rows yourself                | With `virtualized`, `items` only names the values (the input's text for a chosen one whose row is not drawn). A `Collection` draws every item `items` leaves, not the rows in view: draw them as the virtualizer gives them                                                                                                                                                                                                                     |
| You filter                            | With `virtualized`, the combobox shows every row it is given: filter from `onInputValueChange`, and start a new search at the top of the list                                                                                                                                                                                                                                                                                                   |
| A select opens below its trigger      | `alignItemWithTrigger` lays the chosen item over the trigger, and a chosen row far down is not drawn when the list opens: pass `alignItemWithTrigger={false}`                                                                                                                                                                                                                                                                                   |
| The list's padding                    | The rows start below it. Tell the virtualizer (TanStack Virtual's `scrollMargin`) or a row brought to the bottom stops a padding short                                                                                                                                                                                                                                                                                                          |
| A command palette is a combobox       | Command draws every item it has. A combobox with `inline` keeps its list in the page under the input, and takes `virtualized`; its `Popup` then sits in the root, with no portal or positioner                                                                                                                                                                                                                                                  |

## Each framework

The contract is the same on every framework: `virtualized` on the root and `index` on each item.
TanStack Virtual has an adapter for each.

| Framework | Package                                  | What to know                                                                                                                                                                     |
| --------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| React     | `@tanstack/react-virtual`                |                                                                                                                                                                                  |
| Vue       | `@tanstack/vue-virtual`                  | A ref on a part is its component: hand the virtualizer the element (`$el`)                                                                                                       |
| Svelte    | `@tanstack/svelte-virtual`               | A store: read it untracked (`untrack`) where you set its options, since it says it changed with the same object each time                                                        |
| Solid     | `@tanstack/virtual-core`'s `Virtualizer` | The Solid adapter is for Solid 1, and Kirana Primitives for Solid 2: call `_didMount` and `_willUpdate` after each draw, as the adapters do                                      |
| Angular   | `@tanstack/angular-virtual`              | What is written inside a popup's content is made once: put the rows in a part made each time the popup opens (Kirana UI's `*kuiComboboxEachOpening` and `*kuiSelectEachOpening`) |
