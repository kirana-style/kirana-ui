<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Menubar } from "@ui-sdk/svelte/menubar"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { menubar } from "../../../../styles/menubar.styles"

  // ui-sdk's menubar: a row of menus, each `MenubarMenu` inside joining it.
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
  part={Menubar}
  slotName="menubar"
  tag="div"
  {...rest}
  sx={[menubar.root, className as Sx]}
>
  {@render children?.()}
</UisdkPart>
