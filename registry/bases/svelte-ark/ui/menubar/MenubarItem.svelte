<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { MenuItemProps } from "@ark-ui/svelte"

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
    inset?: boolean | undefined
    variant?: "default" | "destructive" | undefined
    asChild?: MenuItemProps["asChild"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<DropdownMenuItem
  {...asChild === undefined ? {} : { asChild }}
  data-slot="menubar-item"
  {inset}
  {variant}
  {...rest}
  sx={[menubar.item, menubar.inset, className as Sx]}
>
  {@render children?.()}
</DropdownMenuItem>
