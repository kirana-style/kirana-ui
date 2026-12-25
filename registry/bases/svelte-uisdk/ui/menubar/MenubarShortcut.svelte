<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { DropdownMenuShortcut } from "../dropdown-menu"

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

<DropdownMenuShortcut
  data-slot="menubar-shortcut"
  {...rest}
  sx={className as Sx}
>
  {@render children?.()}
</DropdownMenuShortcut>
