<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Command } from "@kirana-ui/svelte/command"

  import { command } from "../../../../styles/command.styles"
  import { setCommand } from "./context"

  /**
   * cmdk's command menu on Kirana Primitives': the items come from the markup, what is typed filters them
   * by their text and keywords, groups with no match leave, and choosing an item calls its
   * `onSelect`. The rows keep cmdk's attributes (`cmdk-item` …), which the command's styles read.
   */
  let {
    shouldFilter = true,
    dir,
    onSelect,
    highlightedValue,
    class: className,
    children,
    ...rest
  }: {
    shouldFilter?: boolean | undefined
    dir?: "ltr" | "rtl" | undefined
    /** Heard when an item is chosen, after the item's own `onSelect`. */
    onSelect?: ((value: string) => void) | undefined
    /** The highlighted item's value, while the caller holds it, with `onHighlightedValueChange`. */
    highlightedValue?: string | null | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  // A list, not a Set: nothing drawn reads it, and Svelte asks a Set to be its reactive one.
  const selects: { value: () => string; select: () => void }[] = []
  setCommand({
    register(value, select) {
      const entry = { value, select }
      selects.push(entry)
      return () => void selects.splice(selects.indexOf(entry), 1)
    },
  })
  const chosen = (value: string) => {
    for (const entry of selects) if (entry.value() === value) entry.select()
  }
</script>

<!--
  The highlight is bound to what the caller gives, and what the root writes back is left: given
  nothing, the root keeps what it told as if a caller held it, and a list that is held loses an
  arrow pressed before the next row is drawn.
-->
<Command.Root
  data-slot="command"
  {...{ "cmdk-root": "" }}
  {dir}
  filter={shouldFilter ? undefined : null}
  onSelect={(value: string) => {
    chosen(value)
    onSelect?.(value)
  }}
  bind:highlightedValue={() => highlightedValue, () => {}}
  {...rest}
  sx={[command.root, className as Sx]}
>
  {@render children?.()}
</Command.Root>
