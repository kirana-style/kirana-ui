import { For, createSignal, onCleanup, onSettled } from "solid-js"
import { css } from "@kirana-style/core"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select"
import { createVirtualizer } from "../../../lib/solid2/virtualizer"
import { space } from "../../../core/scales"
import { page } from "../../../styles/page.styles"

type Row = { value: string; label: string }

const rows: Row[] = Array.from({ length: 5_000 }, (_, index) => ({
  value: `item-${index + 1}`,
  label: `Item ${index + 1}`,
}))

const styles = {
  trigger: css({ width: { "*": null, base: space[48] } }),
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

export default function SelectVirtualized() {
  const scrollTo: ScrollTo = { current: () => {} }

  // Every row, drawn or not: the keys and typing go through all of them, and the list opens on
  // the chosen one.
  const collection = {
    count: rows.length,
    label: (index: number) => rows[index]?.label ?? "",
    indexOf: (value: unknown) => rows.findIndex((row) => row.value === value),
    scrollToIndex: (index: number) => scrollTo.current(index),
  }

  return (
    <div sx={page.example}>
      <Select
        items={rows}
        virtualized={collection}
        defaultValue={rows[3_999]!.value}
      >
        <SelectTrigger sx={styles.trigger}>
          <SelectValue placeholder="Select an item" />
        </SelectTrigger>
        {/* The chosen row may not be drawn, so the list opens below the trigger, not over it. */}
        <SelectContent alignItemWithTrigger={false}>
          <VirtualRows scrollTo={scrollTo} />
        </SelectContent>
      </Select>
    </div>
  )
}

/**
 * The rows in view, in the list around them. It is in the page while the list is, so each opening
 * starts a virtualizer of its own.
 */
function VirtualRows(props: { scrollTo: ScrollTo }) {
  let sizer: HTMLDivElement | undefined
  // The rows start below the list's padding, which each style sets.
  const [padding, setPadding] = createSignal(0)

  const virtualizer = createVirtualizer({
    count: rows.length,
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

  const drawn = () => virtualizer.getVirtualItems()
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
        style={{
          transform: `translateY(${(drawn()[0]?.start ?? padding()) - padding()}px)`,
        }}
      >
        <For each={drawn()} keyed={(each) => rows[each.index]!.value}>
          {(each) => {
            const row = () => rows[each().index]!
            return (
              <SelectItem
                ref={virtualizer.measureElement}
                data-index={each().index}
                index={each().index}
                value={row().value}
              >
                {row().label}
              </SelectItem>
            )
          }}
        </For>
      </div>
    </div>
  )
}
