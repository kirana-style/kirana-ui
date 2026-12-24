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

<ul
  data-slot="sidebar-menu-sub"
  data-sidebar="menu-sub"
  {...rest}
  class={className}
  sx={sidebar.menuSub}
>
  {@render children?.()}
</ul>
