import * as React from "react"
import { useVirtualizer } from "@tanstack/react-virtual"
import { css } from "@kirana-style/core"

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../ui/command"
import {
  containerSize,
  fontSize,
  lineHeight,
  space,
} from "../../../core/scales"
import { axes } from "../../../core/axes"
import { radius, theme } from "../../../core/tokens"
import { page } from "../../../styles/page.styles"

type Row = { value: string; label: string; group: string }

const groups = ["File", "Edit", "View", "Go", "Run", "Terminal"]
const verbs = ["Open", "Close", "Rename", "Duplicate", "Move", "Share"]

const commands: Row[] = Array.from({ length: 5_000 }, (_, index) => {
  const group = groups[index % groups.length]!
  const verb = verbs[Math.floor(index / groups.length) % verbs.length]!
  return {
    value: `command-${index + 1}`,
    label: `${group}: ${verb} ${index + 1}`,
    group,
  }
})

const styles = {
  // The command menu's frame, as its demo draws it.
  framed: css({
    maxWidth: containerSize.sm,
    // Nova's and Vega's corners are `rounded-xl!`: a caller's corners do not reach them.
    borderRadius: {
      "*": null,
      base: radius.lg,
      [axes.style.nova]: radius.xl,
      [axes.style.vega]: radius.xl,
    },
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.border,
  }),
  column: css({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: space[3],
    width: "100%",
  }),
  ran: css({
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: theme.mutedForeground,
  }),
  // As tall as every command together: what the list scrolls through.
  sizer: css({ position: "relative", width: "100%" }),
  // The commands drawn, moved down to their place among all of them.
  window: css({
    position: "absolute",
    insetBlockStart: 0,
    insetInlineStart: 0,
    width: "100%",
  }),
}

export default function CommandVirtualized() {
  // What was typed: the commands are filtered here, not by the menu.
  const [query, setQuery] = React.useState("")
  const [ran, setRan] = React.useState<Row | null>(null)
  // How the list brings a command into view.
  const scrollTo = React.useRef<(index: number) => void>(() => {})

  const shown = React.useMemo(() => {
    const text = query.trim().toLowerCase()
    return text
      ? commands.filter((command) => command.label.toLowerCase().includes(text))
      : commands
  }, [query])

  // Every command, drawn or not: the keys move through all of them and ask for one to be drawn.
  const collection = React.useMemo(
    () => ({
      count: shown.length,
      label: (index: number) => shown[index]?.label ?? "",
      indexOf: (value: unknown) =>
        shown.findIndex((command) => command.value === value),
      scrollToIndex: (index: number) => scrollTo.current(index),
    }),
    [shown]
  )

  return (
    <div sx={page.example}>
      <div sx={styles.column}>
        <Command
          virtualized={collection}
          label="Commands"
          onSelect={(value) =>
            setRan(commands.find((command) => command.value === value) ?? null)
          }
          sx={styles.framed}
        >
          <CommandInput
            placeholder="Search 5,000 commands..."
            value={query}
            onValueChange={setQuery}
          />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup>
              <VirtualRows shown={shown} scrollTo={scrollTo} />
            </CommandGroup>
          </CommandList>
        </Command>
        <p sx={styles.ran} aria-live="polite">
          {ran ? `Ran "${ran.label}".` : "Choose a command to run it."}
        </p>
      </div>
    </div>
  )
}

/** The command list a row is in: what scrolls. */
const listOf = (element: Element | null) =>
  element?.closest<HTMLElement>('[data-slot="command-list"]') ?? null

/** The commands in view, in the list around them. */
function VirtualRows({
  shown,
  scrollTo,
}: {
  shown: Row[]
  scrollTo: React.RefObject<(index: number) => void>
}) {
  const sizer = React.useRef<HTMLDivElement>(null)
  // The commands start below the list's padding and the group's, which each style sets.
  const [offset, setOffset] = React.useState(0)

  // oxlint-disable-next-line react/incompatible-library -- the virtualizer measures the page itself: the compiler leaves this component as written.
  const virtualizer = useVirtualizer({
    count: shown.length,
    getScrollElement: () => listOf(sizer.current),
    estimateSize: () => 32,
    overscan: 8,
    scrollMargin: offset,
  })

  React.useLayoutEffect(() => {
    const scroller = listOf(sizer.current)
    if (scroller && sizer.current)
      setOffset(
        sizer.current.getBoundingClientRect().top -
          scroller.getBoundingClientRect().top +
          scroller.scrollTop
      )
    scrollTo.current = (index) => virtualizer.scrollToIndex(index)
    return () => {
      scrollTo.current = () => {}
    }
  }, [scrollTo, virtualizer])

  // Each search starts at its first command.
  React.useLayoutEffect(() => {
    listOf(sizer.current)?.scrollTo({ top: 0 })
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
          transform: `translateY(${(drawn[0]?.start ?? offset) - offset}px)`,
        }}
      >
        {drawn.map((each) => {
          const command = shown[each.index]!
          return (
            <CommandItem
              key={command.value}
              ref={virtualizer.measureElement}
              data-index={each.index}
              index={each.index}
              value={command.value}
            >
              {command.label}
            </CommandItem>
          )
        })}
      </div>
    </div>
  )
}
