<script setup lang="ts">
import { Carousel as CarouselPrimitive } from "@kirana-ui/vue/carousel"
import { useSx } from "@kirana-style/core/vue"

import { carousel } from "../../../../styles/carousel.styles"
import { useCarousel } from "./context"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
const { orientation } = useCarousel()
</script>

<template>
  <div :sx="carousel.viewport" data-slot="carousel-content">
    <CarouselPrimitive.Viewport
      v-bind="attrs"
      :sx="[
        orientation === 'horizontal'
          ? [carousel.content, carousel.scrollerKirana]
          : [carousel.contentVertical, carousel.scrollerVerticalKirana],
        sx,
      ]"
    >
      <slot />
    </CarouselPrimitive.Viewport>
  </div>
</template>
