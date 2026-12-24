<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { DrawerTitleProps } from "@ark-ui/svelte"

  import { DrawerTitle } from "@ark-ui/svelte"

  import { drawer } from "../../../../styles/drawer.styles"

  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    asChild?: DrawerTitleProps["asChild"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<DrawerTitle
  {...asChild === undefined ? {} : { asChild }}
  data-slot="drawer-title"
  {...rest}
  sx={[drawer.title, className as Sx]}
>
  {@render children?.()}
</DrawerTitle>
