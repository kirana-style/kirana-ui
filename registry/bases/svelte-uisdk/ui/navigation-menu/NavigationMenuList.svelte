<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { NavigationMenuList } from "@ui-sdk/svelte/navigation-menu"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { navigationMenu } from "../../../../styles/navigation-menu.styles"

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
  part={NavigationMenuList}
  slotName="navigation-menu-list"
  tag="ul"
  {...rest}
  sx={[navigationMenu.list, className as Sx]}
>
  {@render children?.()}
</UisdkPart>
