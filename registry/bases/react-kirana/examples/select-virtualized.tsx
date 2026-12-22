import * as React from "react"
import { useVirtualizer } from "@tanstack/react-virtual"
import { css } from "@kirana-style/core"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select"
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

export default function SelectVirtualized() {
  // How the open list brings a row into view, while it is open.
  const scrollTo = React.useRef<(index: number) => void>(() => {})

  // Every row, drawn or not: the keys and typing go through all of them, and the list opens on
  // the chosen one.
  const collection = React.useMemo(
    () => ({
      count: rows.length,
      label: (index: number) => rows[index]?.label ?? "",
      indexOf: (value: unknown) => rows.findIndex((row) => row.value === value),
      scrollToIndex: (index: number) => scrollTo.current(index),
    }),
    []
  )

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
function VirtualRows({
  scrollTo,
}: {
  scrollTo: React.RefObject<(index: number) => void>
}) {
  const sizer = React.useRef<HTMLDivElement>(null)
  // The rows start below the list's padding, which each style sets.
  const [padding, setPadding] = React.useState(0)

  // oxlint-disable-next-line react/incompatible-library -- the virtualizer measures the page itself: the compiler leaves this component as written.
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => sizer.current?.parentElement ?? null,
    estimateSize: () => 32,
    overscan: 8,
    scrollMargin: padding,
  })

  React.useLayoutEffect(() => {
    const list = sizer.current?.parentElement
    if (list) setPadding(parseFloat(getComputedStyle(list).paddingTop))
    scrollTo.current = (index) => virtualizer.scrollToIndex(index)
    return () => {
      scrollTo.current = () => {}
    }
  }, [scrollTo, virtualizer])

  const drawn = virtualizer.getVirtualItems()
  return (
    <div
      ref={sizer}
      sx={styles.sizer}
      style={{ height: virtualizer.getTotalSize() }}
    >
      <div
        sx={styles.window}
        style={{
          transform: `translateY(${(drawn[0]?.start ?? padding) - padding}px)`,
        }}
      >
        {drawn.map((each) => {
          const row = rows[each.index]!
          return (
            <SelectItem
              key={row.value}
              ref={virtualizer.measureElement}
              data-index={each.index}
              index={each.index}
              value={row.value}
            >
              {row.label}
            </SelectItem>
          )
        })}
      </div>
    </div>
  )
}
