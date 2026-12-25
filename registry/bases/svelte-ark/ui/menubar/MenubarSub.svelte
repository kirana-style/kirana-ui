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

<!-- Its rows go round from the last to the first, as Base UI's do; Ark's stop there unless told. -->
<DropdownMenuSub loopFocus {...rest}>
  {@render children?.()}
</DropdownMenuSub>
