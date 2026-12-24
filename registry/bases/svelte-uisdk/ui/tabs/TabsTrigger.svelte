<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { TabsTab } from "@ui-sdk/svelte/tabs"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { tabs } from "../../../../styles/tabs.styles"

  let {
    value,
    class: className,
    children,
    ...rest
  }: {
    value: string
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<UisdkPart
  part={TabsTab}
  slotName="tabs-trigger"
  tag="button"
  {value}
  {...rest}
  sx={[tabs.trigger, className as Sx]}
>
  {@render children?.()}
</UisdkPart>
