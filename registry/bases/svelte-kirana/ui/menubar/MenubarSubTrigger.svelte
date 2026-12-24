<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { menubar } from "../../../../styles/menubar.styles"
  import { DropdownMenuSubTrigger } from "../dropdown-menu"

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

<DropdownMenuSubTrigger
  data-slot="menubar-sub-trigger"
  {inset}
  {...rest}
  sx={[menubar.inset, className as Sx]}
>
  {@render children?.()}
</DropdownMenuSubTrigger>
