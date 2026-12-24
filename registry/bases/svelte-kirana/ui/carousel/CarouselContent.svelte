<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import { Carousel as CarouselPrimitive } from "@kirana-ui/svelte/carousel"
  import type { Snippet } from "svelte"
  import type { ClassValue } from "svelte/elements"

  import { carousel } from "../../../../styles/carousel.styles"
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
</script>

<!-- The clipping box, and inside it the view that scrolls. -->
<div sx={carousel.viewport} data-slot="carousel-content">
  <CarouselPrimitive.Viewport
    {...rest}
    sx={[
      context.orientation === "horizontal"
        ? [carousel.content, carousel.scrollerKirana]
        : [carousel.contentVertical, carousel.scrollerVerticalKirana],
      className as Sx,
    ]}
  >
    {@render children?.()}
  </CarouselPrimitive.Viewport>
</div>
