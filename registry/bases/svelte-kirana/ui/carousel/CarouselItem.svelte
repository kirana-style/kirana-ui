<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import { Carousel as CarouselPrimitive } from "@kirana-ui/svelte/carousel"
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

<CarouselPrimitive.Item
  role="group"
  aria-roledescription={labels().slide}
  data-slot="carousel-item"
  {...rest}
  sx={[
    context.orientation === "horizontal"
      ? carousel.item
      : carousel.itemVertical,
    context.align === "start"
      ? carousel.itemKirana
      : context.align === "end"
        ? carousel.itemKiranaEnd
        : carousel.itemKiranaCenter,
    className as Sx,
  ]}
>
  {@render children?.()}
</CarouselPrimitive.Item>
