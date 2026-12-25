<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"

  import { menubar } from "../../../../styles/menubar.styles"
  import { DropdownMenuSeparator } from "../dropdown-menu"

  let {
    class: className,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<DropdownMenuSeparator
  data-slot="menubar-separator"
  {...rest}
  sx={[menubar.separator, className as Sx]}
/>
