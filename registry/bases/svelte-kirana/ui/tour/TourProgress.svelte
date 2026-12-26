<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { tour } from "../../../../styles/tour.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { useTourShown } from "./context"

  /** The step's place in the tour, "1 of 3", unless given children. */
  let {
    class: className,
    children,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const shown = useTourShown()
  const labels = useLabels("tour")
</script>

<span data-slot="tour-progress" {...rest} class={className} sx={tour.progress}>
  {#if children}
    {@render children()}
  {:else if shown()}
    {labels().progress(shown()!.current, shown()!.total)}
  {/if}
</span>
