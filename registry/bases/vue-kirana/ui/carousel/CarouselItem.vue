<script setup lang="ts">
import { Carousel as CarouselPrimitive } from "@kirana-ui/vue/carousel"
import { useSx } from "@kirana-style/core/vue"

import { carousel } from "../../../../styles/carousel.styles"
import { useCarousel } from "./context"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
const { orientation, align } = useCarousel()
</script>

<template>
  <CarouselPrimitive.Item
    role="group"
    aria-roledescription="slide"
    data-slot="carousel-item"
    v-bind="attrs"
    :sx="[
      orientation === 'horizontal' ? carousel.item : carousel.itemVertical,
      align === 'start'
        ? carousel.itemKirana
        : align === 'end'
          ? carousel.itemKiranaEnd
          : carousel.itemKiranaCenter,
      sx,
    ]"
  >
    <slot />
  </CarouselPrimitive.Item>
</template>
