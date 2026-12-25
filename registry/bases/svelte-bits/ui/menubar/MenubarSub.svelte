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
    open?: boolean | undefined
    defaultOpen?: boolean | undefined
    onOpenChange?: ((details: { open: boolean }) => void) | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<DropdownMenuSub bind:open {...rest}>
  {@render children?.()}
</DropdownMenuSub>
