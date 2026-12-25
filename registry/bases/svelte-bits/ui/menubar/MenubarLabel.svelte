<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { menubar } from "../../../../styles/menubar.styles"
  import { DropdownMenuLabel } from "../dropdown-menu"

  // The group's label: inside its group, as Base UI's label must be.
  let {
    inset = false,
    class: className,
    children,
    ...rest
  }: {
    inset?: boolean | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<DropdownMenuLabel
  data-slot="menubar-label"
  {inset}
  {...rest}
  sx={[menubar.label, className as Sx]}
>
  {@render children?.()}
</DropdownMenuLabel>
