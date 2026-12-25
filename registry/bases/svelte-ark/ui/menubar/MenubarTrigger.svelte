<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { MenuTriggerProps } from "@ark-ui/svelte"

  import { menubar } from "../../../../styles/menubar.styles"
  import { DropdownMenuTrigger } from "../dropdown-menu"

  // A row of the bar: the bar holds its tab stop (`bar.ts`).
  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    asChild?: MenuTriggerProps["asChild"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<DropdownMenuTrigger
  {...asChild === undefined ? {} : { asChild }}
  data-slot="menubar-trigger"
  role="menuitem"
  {...rest}
  sx={[menubar.trigger, className as Sx]}
>
  {@render children?.()}
</DropdownMenuTrigger>
