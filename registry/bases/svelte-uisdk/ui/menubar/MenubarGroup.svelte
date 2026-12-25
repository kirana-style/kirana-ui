<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { DropdownMenuGroup } from "../dropdown-menu"

  let {
    class: className,
    children,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<DropdownMenuGroup data-slot="menubar-group" {...rest} sx={className as Sx}>
  {@render children?.()}
</DropdownMenuGroup>
