<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { ProgressIndicator } from "@ui-sdk/svelte/progress"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { progress } from "../../../../styles/progress.styles"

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
  part={ProgressIndicator}
  slotName="progress-indicator"
  tag="div"
  {...rest}
  sx={[progress.indicator, className as Sx]}
>
  {@render children?.()}
</UisdkPart>
