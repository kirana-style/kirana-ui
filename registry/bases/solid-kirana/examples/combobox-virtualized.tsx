import {
  For,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onSettled,
} from "solid-js"
import { css } from "@kirana-style/core"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "../ui/combobox"
import { createVirtualizer } from "../../../lib/solid2/virtualizer"
import { page } from "../../../styles/page.styles"

type Row = { value: string; label: string }

const rows: Row[] = Array.from({ length: 10_000 }, (_, index) => ({
  value: `item-${index + 1}`,
  label: `Item ${index + 1}`,
}))

const styles = {
  // As tall as every row together: what the list scrolls through.
  sizer: css({ position: "relative", width: "100%" }),
  // The rows drawn, moved down to their place among all of them.
  window: css({
    position: "absolute",
    insetBlockStart: 0,
    insetInlineStart: 0,
    width: "100%",
  }),
}

/** How the open list brings a row into view, while it is open. */
type ScrollTo = { current: (index: number) => void }

export default function ComboboxVirtualized() {
  // What was typed: the rows are filtered here, not by the combobox.
  const [query, setQuery] = createSignal("")
  const scrollTo: ScrollTo = { current: () => {} }

  const shown = createMemo(() => {
    const text = query().trim().toLowerCase()
    return text
      ? rows.filter((row) => row.label.toLowerCase().includes(text))
      : rows
  })

  // Every row, drawn or not: the keys move through all of them and ask for a row to be drawn.
  const collection = createMemo(() => {
    const list = shown()
    return {
      count: list.length,
      label: (index: number) => list[index]?.label ?? "",
      indexOf: (value: unknown) => list.indexOf(value as Row),
      scrollToIndex: (index: number) => scrollTo.current(index),
    }
  })

  return (
    <div sx={page.example}>
      <Combobox
        virtualized={collection()}
        onInputValueChange={(value: string, details: { reason: string }) =>
          // A chosen row's label fills the input: only typing filters.
          setQuery(details.reason === "input-change" ? value : "")
        }
      >
        <ComboboxInput placeholder="Search 10,000 items" />
        <ComboboxContent>
          <ComboboxEmpty>No items found.</ComboboxEmpty>
          <ComboboxList>
            <VirtualRows shown={shown()} scrollTo={scrollTo} />
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}

/**
 * The rows in view, in the list around them. It is in the page while the list is, so each opening
 * starts a virtualizer of its own.
 */
function VirtualRows(props: { shown: Row[]; scrollTo: ScrollTo }) {
  let sizer: HTMLDivElement | undefined
  // The rows start below the list's padding, which each style sets.
  const [padding, setPadding] = createSignal(0)

  const virtualizer = createVirtualizer({
    get count() {
      return props.shown.length
    },
    getScrollElement: () => sizer?.parentElement ?? null,
    estimateSize: () => 32,
    overscan: 8,
    get scrollMargin() {
      return padding()
    },
  })

  // Set as the rows are made, before the list asks for its chosen row.
  const scrollTo = props.scrollTo
  scrollTo.current = (index) => virtualizer.scrollToIndex(index)
  onCleanup(() => {
    scrollTo.current = () => {}
  })
  onSettled(() => {
    const list = sizer?.parentElement
    if (list) setPadding(parseFloat(getComputedStyle(list).paddingTop))
  })

  // A new search starts at its first row.
  createEffect(
    () => props.shown,
    () => {
      sizer?.parentElement?.scrollTo({ top: 0 })
    },
    { defer: true }
  )

  // Each row drawn, with its place among all of them.
  const drawn = createMemo(() =>
    virtualizer
      .getVirtualItems()
      .map((each) => ({ index: each.index, row: props.shown[each.index]! }))
  )
  const first = () => virtualizer.getVirtualItems()[0]?.start ?? padding()
  return (
    <div
      ref={(element: HTMLDivElement) => {
        sizer = element
      }}
      sx={styles.sizer}
      style={{ height: `${virtualizer.getTotalSize()}px` }}
    >
      <div
        sx={styles.window}
        style={{ transform: `translateY(${first() - padding()}px)` }}
      >
        <For
          each={drawn()}
          // Keyed by place and value: the list keeps the place a row first had, and an item the
          // value it was first given, so a row the filter moves is drawn anew.
          keyed={(each) => `${each.index} ${each.row.value}`}
        >
          {(each) => (
            <ComboboxItem
              ref={virtualizer.measureElement}
              data-index={each().index}
              index={each().index}
              value={each().row}
            >
              {each().row.label}
            </ComboboxItem>
          )}
        </For>
      </div>
    </div>
  )
}
