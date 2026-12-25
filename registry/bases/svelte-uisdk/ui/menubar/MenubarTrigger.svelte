<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import type { AsChild } from "../../../../lib/svelte/as-child"
  import { menubar } from "../../../../styles/menubar.styles"
  import { DropdownMenuTrigger } from "../dropdown-menu"

  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    asChild?: AsChild<"button"> | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<DropdownMenuTrigger
  data-slot="menubar-trigger"
  {asChild}
  {...rest}
  sx={[menubar.trigger, className as Sx]}
>
  {@render children?.()}
</DropdownMenuTrigger>
