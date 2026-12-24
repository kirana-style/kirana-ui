<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { SelectGroupLabel } from "@ui-sdk/svelte/select"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { menuLabel } from "../../../../styles/menu.styles"
  import { select } from "../../../../styles/select.styles"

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
  part={SelectGroupLabel}
  slotName="select-label"
  tag="div"
  {...rest}
  sx={[menuLabel, select.label, className as Sx]}
>
  {@render children?.()}
</UisdkPart>
