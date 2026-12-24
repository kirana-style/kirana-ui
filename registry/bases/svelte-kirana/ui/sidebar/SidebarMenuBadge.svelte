<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { sidebar } from "../../../../styles/sidebar.styles"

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

<div
  data-slot="sidebar-menu-badge"
  data-sidebar="menu-badge"
  {...rest}
  class={className}
  sx={sidebar.menuBadge}
>
  {@render children?.()}
</div>
