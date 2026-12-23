import * as React from "react"
import { useVirtualizer } from "@tanstack/react-virtual"
import { Combobox as ComboboxPrimitive } from "@kirana-ui/react/combobox"
import { css, props as styleProps } from "@kirana-style/core"

import { IconPlaceholder } from "../../../icons/icon-placeholder"
import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "../ui/combobox"
import { InputGroupAddon } from "../ui/input-group"
import {
  containerSize,
  fontSize,
  lineHeight,
  space,
} from "../../../core/scales"
import { axes } from "../../../core/axes"
import { radius, theme } from "../../../core/tokens"
import { page } from "../../../styles/page.styles"

type Command = { value: string; label: string; group: string }

const groups = ["File", "Edit", "View", "Go", "Run", "Terminal"]
const verbs = ["Open", "Close", "Rename", "Duplicate", "Move", "Share"]

const commands: Command[] = Array.from({ length: 5_000 }, (_, index) => {
  const group = groups[index % groups.length]!
  const verb = verbs[Math.floor(index / groups.length) % verbs.length]!
  return {
    value: `command-${index + 1}`,
    label: `${group}: ${verb} ${index + 1}`,
    group,
  }
})

const styles = {
  // The palette's frame, as the command menu's demo draws it.
  framed: css({
    display: "flex",
    flexDirection: "column",
    width: "100%",
    maxWidth: containerSize.sm,
    overflow: "hidden",
    borderRadius: {
      "*": null,
      base: radius.lg,
      [axes.style.nova]: radius.xl,
      [axes.style.vega]: radius.xl,
    },
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.border,
    padding: space[1],
    gap: space[1],
  }),
  column: css({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: space[3],
    width: "100%",
  }),
  popup: css({ display: "flex", flexDirection: "column" }),
  list: css({ height: space[72] }),
  ran: css({
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: theme.mutedForeground,
  }),
  sizer: css({ position: "relative", width: "100%" }),
  window: css({
    position: "absolute",
    insetBlockStart: 0,
    insetInlineStart: 0,
    width: "100%",
  }),
}

export default function CommandVirtualized() {
  const [query, setQuery] = React.useState("")
  const [ran, setRan] = React.useState<Command | null>(null)
  // How the list brings a row into view.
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
      indexOf: (value: unknown) => shown.indexOf(value as Command),
      scrollToIndex: (index: number) => scrollTo.current(index),
    }),
    [shown]
  )

  return (
    <div sx={page.example}>
      <div sx={styles.column}>
        {/* `inline`: the list is always in the page, under the input, as a command menu's is. */}
        <Combobox
          inline
          virtualized={collection}
          value={ran}
          onValueChange={setRan}
          onInputValueChange={(value, details) =>
            setQuery(details.reason === "input-change" ? value : "")
          }
        >
          <div sx={styles.framed}>
            <ComboboxInput
              placeholder="Search 5,000 commands..."
              showTrigger={false}
            >
              <InputGroupAddon>
                <IconPlaceholder
                  lucide="SearchIcon"
                  tabler="IconSearch"
                  hugeicons="SearchIcon"
                  phosphor="MagnifyingGlassIcon"
                  remixicon="RiSearchLine"
                />
              </InputGroupAddon>
            </ComboboxInput>
            {/* The list's own box, in the page: a popup with no portal or placement. The
                registry's ComboboxContent always places one against the input. */}
            <ComboboxPrimitive.Popup {...styleProps(styles.popup)}>
              <ComboboxEmpty>No results found.</ComboboxEmpty>
              <ComboboxList sx={styles.list}>
                <VirtualRows shown={shown} scrollTo={scrollTo} />
              </ComboboxList>
            </ComboboxPrimitive.Popup>
          </div>
        </Combobox>
        <p sx={styles.ran} aria-live="polite">
          {ran ? `Ran "${ran.label}".` : "Choose a command to run it."}
        </p>
      </div>
    </div>
  )
}

/** The commands in view, in the list around them. */
function VirtualRows({
  shown,
  scrollTo,
}: {
  shown: Command[]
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

  // Each search starts at its first command.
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
          const command = shown[each.index]!
          return (
            <ComboboxItem
              // Keyed by place: the list keeps the place a row first had, so a row kept
              // while the filter moves it would answer to its old one.
              key={each.key}
              ref={virtualizer.measureElement}
              data-index={each.index}
              index={each.index}
              value={command}
            >
              {command.label}
            </ComboboxItem>
          )
        })}
      </div>
    </div>
  )
}
