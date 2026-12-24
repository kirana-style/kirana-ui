<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { menuShortcut } from "../../../../styles/menu.styles"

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

<span
  data-slot="dropdown-menu-shortcut"
  {...rest}
  sx={[menuShortcut, className as Sx]}
>
  {@render children?.()}
</span>
