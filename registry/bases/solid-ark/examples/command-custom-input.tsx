import { For, Show, createMemo, createSignal } from "solid-js"
import { css } from "@kirana-style/core"

import {
  Command,
  CommandEmpty,
  CommandField,
  CommandGroup,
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

type Doc = { value: string; title: string; section: string }

const docs: Doc[] = [
  { value: "installation", title: "Installation", section: "Get started" },
  { value: "cli", title: "CLI", section: "Get started" },
  { value: "theming", title: "Theming", section: "Design system" },
  { value: "dark-mode", title: "Dark mode", section: "Design system" },
  { value: "command", title: "Command", section: "Components" },
  { value: "dialog", title: "Dialog", section: "Components" },
]

const sections = [...new Set(docs.map((doc) => doc.section))]

/** Every word typed, in any order, is in the page's title or its section's name. */
function matches(doc: Doc, query: string) {
  const text = `${doc.title} ${doc.section}`.toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word))
}

const styles = {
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
  // The search box's own head: the input and how many pages it found, over a line.
  head: css({
    display: "flex",
    alignItems: "center",
    gap: space[2],
    paddingInline: space[3],
    borderBottomWidth: "1px",
    borderBottomStyle: "solid",
    borderBottomColor: theme.border,
  }),
  field: css({ height: space[10], minWidth: 0 }),
  count: css({
    flexShrink: 0,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: theme.mutedForeground,
  }),
  opened: css({
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: theme.mutedForeground,
  }),
}

export default function CommandCustomInput() {
  // What was typed: the pages are filtered here, not by the menu.
  const [query, setQuery] = createSignal("")
  const [opened, setOpened] = createSignal<Doc | null>(null)
  const shown = createMemo(() => docs.filter((doc) => matches(doc, query())))

  return (
    <div sx={page.example}>
      <div sx={styles.column}>
        <Command shouldFilter={false} sx={styles.framed}>
          <div sx={styles.head}>
            <CommandField
              placeholder="Search the docs..."
              onInput={(
                event: InputEvent & { currentTarget: HTMLInputElement }
              ) => setQuery(event.currentTarget.value)}
              sx={styles.field}
            />
            <span sx={styles.count}>
              {shown().length} of {docs.length}
            </span>
          </div>
          <CommandList>
            <CommandEmpty>No pages found.</CommandEmpty>
            <For each={sections}>
              {(section) => {
                const rows = () =>
                  shown().filter((doc) => doc.section === section)
                return (
                  <Show when={rows().length > 0}>
                    <CommandGroup heading={section}>
                      <For each={rows()}>
                        {(doc) => (
                          <CommandItem
                            value={doc.value}
                            onSelect={() => setOpened(doc)}
                          >
                            {doc.title}
                          </CommandItem>
                        )}
                      </For>
                    </CommandGroup>
                  </Show>
                )
              }}
            </For>
          </CommandList>
        </Command>
        <p sx={styles.opened} aria-live="polite">
          {opened()
            ? `Opened ${opened()!.title}.`
            : "Choose a page to open it."}
        </p>
      </div>
    </div>
  )
}
