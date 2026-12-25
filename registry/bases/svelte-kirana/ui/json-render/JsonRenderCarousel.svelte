<script lang="ts">
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { jsonRender } from "../../../../styles/json-render.styles"
  import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
  } from "../carousel"
  import type { ElementProps } from "./context.svelte"

  let { props }: ElementProps<"Carousel"> = $props()

  const labels = useLabels("jsonRender")
</script>

<Carousel aria-label={labels().carousel}>
  <CarouselContent>
    {#each props.items ?? [] as item, index (index)}
      <CarouselItem sx={jsonRender.carouselItem}>
        <div sx={jsonRender.carouselCard}>
          {#if item.title}
            <p sx={jsonRender.carouselTitle}>{item.title}</p>
          {/if}
          {#if item.description}
            <p sx={jsonRender.carouselDescription}>{item.description}</p>
          {/if}
        </div>
      </CarouselItem>
    {/each}
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>
