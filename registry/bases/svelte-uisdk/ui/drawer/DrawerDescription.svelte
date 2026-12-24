<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { DrawerDescription } from "@ui-sdk/svelte/drawer"

  import type { AsChild } from "../../../../lib/svelte/as-child"
  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { drawer } from "../../../../styles/drawer.styles"

  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    asChild?: AsChild<"p"> | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<UisdkPart
  part={DrawerDescription}
  slotName="drawer-description"
  tag="p"
  {asChild}
  {...rest}
  sx={[drawer.description, className as Sx]}
>
  {@render children?.()}
</UisdkPart>
