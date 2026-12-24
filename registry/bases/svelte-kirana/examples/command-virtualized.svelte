<script lang="ts">
  import { css } from "@kirana-style/core"

  import VirtualRows from "../components/command-virtualized/VirtualRows.svelte"
  import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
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
  }

  // What was typed: the commands are filtered here, not by the menu.
  let query = $state("")
  let ran = $state<Row | null>(null)
  // How the list brings a command into view.
  const scrollTo = { current: (_index: number) => {} }

  const shown = $derived.by(() => {
    const text = query.trim().toLowerCase()
    return text
      ? commands.filter((command) => command.label.toLowerCase().includes(text))
      : commands
  })

  // Every command, drawn or not: the keys move through all of them and ask for one to be drawn.
  const collection = $derived({
    count: shown.length,
    label: (index: number) => shown[index]?.label ?? "",
    indexOf: (value: unknown) =>
      shown.findIndex((command) => command.value === value),
    scrollToIndex: (index: number) => scrollTo.current(index),
  })
</script>

<div sx={page.example}>
  <div sx={styles.column}>
    <Command
      virtualized={collection}
      aria-label="Commands"
      sx={styles.framed}
      onInputValueChange={(value: string) => (query = value)}
      onSelect={(value: string) =>
        (ran = commands.find((command) => command.value === value) ?? null)
      }
    >
      <CommandInput placeholder="Search 5,000 commands..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup>
          <VirtualRows {shown} {scrollTo} />
        </CommandGroup>
      </CommandList>
    </Command>
    <p sx={styles.ran} aria-live="polite">
      {ran ? `Ran "${ran.label}".` : "Choose a command to run it."}
    </p>
  </div>
</div>
