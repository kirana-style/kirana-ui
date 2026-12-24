<script lang="ts">
  import emblaCarouselSvelte from "embla-carousel-svelte"
  import type { Snippet } from "svelte"
  import { fromAction } from "svelte/attachments"
  import type { ClassValue } from "svelte/elements"

  import { carousel } from "../../../../styles/carousel.styles"
  import type { CarouselApi } from "./context"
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
  // Embla's action says the carousel is made with an `emblaInit` event on the viewport. Spread from
  // here, it is set before the attachment runs the action, as an event attribute beside `use:` was.
  const viewportEvents = {
    onemblaInit: (event: CustomEvent<CarouselApi>) =>
      context.init(event.detail),
  }
</script>

<!-- The viewport Embla moves: its action as an attachment, with the carousel's options and plugins. -->
<div
  {@attach fromAction(emblaCarouselSvelte, () => ({
    options: context.options,
    plugins: context.plugins,
  }))}
  {...viewportEvents}
  sx={carousel.viewport}
  data-slot="carousel-content"
>
  <div
    {...rest}
    class={className}
    sx={
      context.orientation === "horizontal"
        ? carousel.content
        : carousel.contentVertical
    }
  >
    {@render children?.()}
  </div>
</div>
