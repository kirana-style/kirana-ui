<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { DrawerBackdrop } from "@ui-sdk/svelte/drawer"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { drawer } from "../../../../styles/drawer.styles"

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

<UisdkPart
  part={DrawerBackdrop}
  slotName="drawer-overlay"
  tag="div"
  {...rest}
  sx={[drawer.overlay, className as Sx]}
>
  {@render children?.()}
</UisdkPart>
