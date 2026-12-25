<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { menubar } from "../../../../styles/menubar.styles"
  import { DropdownMenuContent } from "../dropdown-menu"

  let {
    side = "bottom",
    sideOffset = 8,
    align = "start",
    alignOffset = -4,
    class: className,
    children,
    ...rest
  }: {
    side?:
      | "top"
      | "right"
      | "bottom"
      | "left"
      | "inline-start"
      | "inline-end"
      | undefined
    sideOffset?: number | undefined
    align?: "start" | "center" | "end" | undefined
    alignOffset?: number | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<DropdownMenuContent
  data-slot="menubar-content"
  {side}
  {sideOffset}
  {align}
  {alignOffset}
  {...rest}
  sx={[menubar.content, className as Sx]}
>
  {@render children?.()}
</DropdownMenuContent>
