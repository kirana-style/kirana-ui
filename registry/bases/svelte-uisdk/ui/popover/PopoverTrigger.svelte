<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { PopoverTrigger } from "@ui-sdk/svelte/popover"

  import type { AsChild } from "../../../../lib/svelte/as-child"
  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"

  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    asChild?: AsChild | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<UisdkPart
  part={PopoverTrigger}
  slotName="popover-trigger"
  tag="button"
  {asChild}
  {...rest}
  sx={className as Sx}
>
  {@render children?.()}
</UisdkPart>
