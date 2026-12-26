<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Tour } from "@kirana-ui/svelte/tour"

  import { tour } from "../../../../styles/tour.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { Button } from "../button"

  /** An outline Button that goes back a step, "Back" unless given children. */
  let {
    class: className,
    children,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("tour")
</script>

<Tour.Previous data-slot="tour-previous" {...rest}>
  {#snippet child({ props })}
    <Button
      {...props}
      variant="outline"
      size="sm"
      sx={[tour.previous, className as Sx]}
    >
      {#if children}{@render children()}{:else}{labels().previous}{/if}
    </Button>
  {/snippet}
</Tour.Previous>
