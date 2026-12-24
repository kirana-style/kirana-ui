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

<li
  data-slot="sidebar-menu-sub-item"
  data-sidebar="menu-sub-item"
  {...rest}
  class={className}
  sx={sidebar.menuSubItem}
>
  {@render children?.()}
</li>
