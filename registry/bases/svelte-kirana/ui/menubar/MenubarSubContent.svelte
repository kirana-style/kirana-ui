<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { menubar } from "../../../../styles/menubar.styles"
  import { DropdownMenuSubContent } from "../dropdown-menu"

  // `side`, `align` and their offsets go to DropdownMenu's submenu, whose defaults are the bar's too.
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

<DropdownMenuSubContent
  data-slot="menubar-sub-content"
  {...rest}
  sx={[menubar.subContent, className as Sx]}
>
  {@render children?.()}
</DropdownMenuSubContent>
