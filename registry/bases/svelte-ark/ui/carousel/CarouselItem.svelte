<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { carousel } from "../../../../styles/carousel.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { useCarousel } from "./context"

  let {
    class: className,
    children,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const context = useCarousel()
  const labels = useLabels("carousel")
</script>

<div
  role="group"
  aria-roledescription={labels().slide}
  data-slot="carousel-item"
  {...rest}
  class={className}
  sx={
    context.orientation === "horizontal" ? carousel.item : carousel.itemVertical
  }
>
  {@render children?.()}
</div>
