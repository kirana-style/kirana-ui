<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { PopoverDescription } from "@ui-sdk/svelte/popover"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { popover } from "../../../../styles/popover.styles"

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
  part={PopoverDescription}
  slotName="popover-description"
  tag="p"
  {...rest}
  sx={[popover.description, className as Sx]}
>
  {@render children?.()}
</UisdkPart>
