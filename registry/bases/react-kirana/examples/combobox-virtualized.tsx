import * as React from "react"
import { useVirtualizer } from "@tanstack/react-virtual"
import { css } from "@kirana-style/core"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "../ui/combobox"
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

export default function ComboboxVirtualized() {
  // What was typed: the rows are filtered here, not by the combobox.
  const [query, setQuery] = React.useState("")
  // How the open list brings a row into view, while it is open.
  const scrollTo = React.useRef<(index: number) => void>(() => {})

  const shown = React.useMemo(() => {
    const text = query.trim().toLowerCase()
    return text
      ? rows.filter((row) => row.label.toLowerCase().includes(text))
      : rows
  }, [query])

  // Every row, drawn or not: the keys move through all of them and ask for a row to be drawn.
  const collection = React.useMemo(
    () => ({
      count: shown.length,
      label: (index: number) => shown[index]?.label ?? "",
      indexOf: (value: unknown) => shown.indexOf(value as Row),
      scrollToIndex: (index: number) => scrollTo.current(index),
    }),
    [shown]
  )

  return (
    <div sx={page.example}>
      <Combobox
        virtualized={collection}
        onInputValueChange={(value, details) =>
          // A chosen row's label fills the input: only typing filters.
          setQuery(details.reason === "input-change" ? value : "")
        }
      >
        <ComboboxInput placeholder="Search 10,000 items" />
        <ComboboxContent>
          <ComboboxEmpty>No items found.</ComboboxEmpty>
          <ComboboxList>
            <VirtualRows shown={shown} scrollTo={scrollTo} />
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
function VirtualRows({
  shown,
  scrollTo,
}: {
  shown: Row[]
  scrollTo: React.RefObject<(index: number) => void>
}) {
  const sizer = React.useRef<HTMLDivElement>(null)
  // The rows start below the list's padding, which each style sets.
  const [padding, setPadding] = React.useState(0)

  // oxlint-disable-next-line react/incompatible-library -- the virtualizer measures the page itself: the compiler leaves this component as written.
  const virtualizer = useVirtualizer({
    count: shown.length,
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

  // A new search starts at its first row.
  React.useLayoutEffect(() => {
    sizer.current?.parentElement?.scrollTo({ top: 0 })
  }, [shown])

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
          const row = shown[each.index]!
          return (
            <ComboboxItem
              // Keyed by place: the list keeps the place a row first had, so a row kept
              // while the filter moves it would answer to its old one.
              key={each.key}
              ref={virtualizer.measureElement}
              data-index={each.index}
              index={each.index}
              value={row}
            >
              {row.label}
            </ComboboxItem>
          )
        })}
      </div>
    </div>
  )
}
