<script lang="ts">
  import type { Snippet } from "svelte"

  import { DropdownMenuSub } from "../dropdown-menu"

  /**
   * A submenu, DropdownMenu's, taking its props (`open`, bound or with `onOpenChange`,
   * `defaultOpen`). It renders no element.
   */
  let {
    open = $bindable(),
    children,
    ...rest
  }: {
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (details: { open: boolean }) => void
    children?: Snippet
    [attribute: string]: unknown
  } = $props()
</script>

<DropdownMenuSub bind:open {...rest}>
  {@render children?.()}
</DropdownMenuSub>
