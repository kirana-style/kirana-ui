<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { DrawerTriggerProps } from "@ark-ui/svelte"

  import { DrawerTrigger } from "@ark-ui/svelte"

  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    asChild?: DrawerTriggerProps["asChild"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<DrawerTrigger
  {...asChild === undefined ? {} : { asChild }}
  data-slot="drawer-trigger"
  {...rest}
  sx={className as Sx}
>
  {@render children?.()}
</DrawerTrigger>
