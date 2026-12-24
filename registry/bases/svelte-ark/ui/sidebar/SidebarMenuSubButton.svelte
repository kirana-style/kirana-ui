<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { PropsFn } from "@ark-ui/svelte"

  import { Ark } from "@ark-ui/svelte"

  import { sidebar } from "../../../../styles/sidebar.styles"

  let {
    asChild,
    size = "md",
    isActive = false,
    class: className,
    children,
    ...rest
  }: {
    size?: "sm" | "md" | undefined
    isActive?: boolean | undefined
    asChild?: Snippet<[PropsFn<"a">]> | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<Ark
  as="a"
  data-slot="sidebar-menu-sub-button"
  data-sidebar="menu-sub-button"
  data-size={size}
  data-active={isActive ? "" : undefined}
  {...rest}
  sx={[sidebar.menuSubButton, className as Sx]}
  {...asChild === undefined ? {} : { asChild }}
>
  {@render children?.()}
</Ark>
