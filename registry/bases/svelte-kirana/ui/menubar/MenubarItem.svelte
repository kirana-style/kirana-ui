<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import type { AsChild } from "../../../../lib/svelte/as-child"
  import { menubar } from "../../../../styles/menubar.styles"
  import { DropdownMenuItem } from "../dropdown-menu"

  let {
    inset = false,
    variant = "default",
    asChild,
    class: className,
    children,
    ...rest
  }: {
    inset?: boolean
    variant?: "default" | "destructive"
    asChild?: AsChild<"div">
    class?: ClassValue | null
    children?: Snippet
    [attribute: string]: unknown
  } = $props()
</script>

<DropdownMenuItem data-slot="menubar-item" {inset} {variant} {asChild} {...rest} sx={[menubar.item, menubar.inset, className as Sx]}>
  {@render children?.()}
</DropdownMenuItem>
