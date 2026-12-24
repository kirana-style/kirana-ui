<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { drawer } from "../../../../styles/drawer.styles"

  let {
    class: className,
    children: _children,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<div
  data-slot="drawer-swipe-handle"
  aria-hidden="true"
  {...rest}
  sx={[drawer.swipeHandle, className as Sx]}
></div>
