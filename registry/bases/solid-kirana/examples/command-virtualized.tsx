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
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../ui/command"
import { createVirtualizer } from "../../../lib/solid2/virtualizer"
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

/** How the list brings a command into view. */
type ScrollTo = { current: (index: number) => void }

export default function CommandVirtualized() {
  // What was typed: the commands are filtered here, not by the menu.
  const [query, setQuery] = createSignal("")
  const [ran, setRan] = createSignal<Row | null>(null)
  const scrollTo: ScrollTo = { current: () => {} }

  const shown = createMemo(() => {
    const text = query().trim().toLowerCase()
    return text
      ? commands.filter((command) => command.label.toLowerCase().includes(text))
      : commands
  })

  // Every command, drawn or not: the keys move through all of them and ask for one to be drawn.
  const collection = createMemo(() => {
    const list = shown()
    return {
      count: list.length,
      label: (index: number) => list[index]?.label ?? "",
      indexOf: (value: unknown) =>
        list.findIndex((command) => command.value === value),
      scrollToIndex: (index: number) => scrollTo.current(index),
    }
  })

  return (
    <div sx={page.example}>
      <div sx={styles.column}>
        <Command
          virtualized={collection()}
          aria-label="Commands"
          sx={styles.framed}
          onInputValueChange={(value: string) => setQuery(value)}
          onSelect={(value: string) =>
            setRan(commands.find((command) => command.value === value) ?? null)
          }
        >
          <CommandInput placeholder="Search 5,000 commands..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup>
              <VirtualRows shown={shown()} scrollTo={scrollTo} />
            </CommandGroup>
          </CommandList>
        </Command>
        <p sx={styles.ran} aria-live="polite">
          {ran() ? `Ran "${ran()!.label}".` : "Choose a command to run it."}
        </p>
      </div>
    </div>
  )
}

/** The command list a row is in: what scrolls. */
const listOf = (element: Element | undefined) =>
  element?.closest<HTMLElement>('[data-slot="command-list"]') ?? null

/** The commands in view, in the list around them. */
function VirtualRows(props: { shown: Row[]; scrollTo: ScrollTo }) {
  let sizer: HTMLDivElement | undefined
  // The commands start below the list's padding and the group's, which each style sets.
  const [offset, setOffset] = createSignal(0)

  const virtualizer = createVirtualizer({
    get count() {
      return props.shown.length
    },
    getScrollElement: () => listOf(sizer),
    estimateSize: () => 32,
    overscan: 8,
    get scrollMargin() {
      return offset()
    },
  })

  // Set as the rows are made, before the menu asks for a command.
  const scrollTo = props.scrollTo
  scrollTo.current = (index) => virtualizer.scrollToIndex(index)
  onCleanup(() => {
    scrollTo.current = () => {}
  })
  onSettled(() => {
    const scroller = listOf(sizer)
    if (scroller && sizer)
      setOffset(
        sizer.getBoundingClientRect().top -
          scroller.getBoundingClientRect().top +
          scroller.scrollTop
      )
  })

  // Each search starts at its first command.
  createEffect(
    () => props.shown,
    () => {
      listOf(sizer)?.scrollTo({ top: 0 })
    },
    { defer: true }
  )

  // Each command drawn, with its place among all of them.
  const drawn = createMemo(() =>
    virtualizer
      .getVirtualItems()
      .map((each) => ({ index: each.index, row: props.shown[each.index]! }))
  )
  const first = () => virtualizer.getVirtualItems()[0]?.start ?? offset()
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
        style={{ transform: `translateY(${first() - offset()}px)` }}
      >
        <For each={drawn()} keyed={(each) => each.row.value}>
          {(each) => (
            <CommandItem
              ref={virtualizer.measureElement}
              data-index={each().index}
              index={each().index}
              value={each().row.value}
            >
              {each().row.label}
            </CommandItem>
          )}
        </For>
      </div>
    </div>
  )
}
