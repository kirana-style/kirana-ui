<script lang="ts">
  import type { Snippet } from "svelte"

  import { DropdownMenuSub } from "../dropdown-menu"

  /** A submenu, DropdownMenu's, taking its props. It renders no element. */
  let {
    children,
    ...rest
  }: {
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<DropdownMenuSub {...rest}>
  {@render children?.()}
</DropdownMenuSub>
