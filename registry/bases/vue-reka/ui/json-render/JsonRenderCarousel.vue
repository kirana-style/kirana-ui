<script setup lang="ts">
import { useLabels } from "../../../../lib/vue/labels-provider"
import { jsonRender } from "../../../../styles/json-render.styles"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../carousel"
import { elementProps } from "./context"

defineProps(elementProps<"Carousel">())
const labels = useLabels("jsonRender")
</script>

<template>
  <Carousel :aria-label="labels.carousel">
    <CarouselContent>
      <CarouselItem
        v-for="(item, index) in props.items"
        :key="index"
        :sx="jsonRender.carouselItem"
      >
        <div :sx="jsonRender.carouselCard">
          <p v-if="item.title" :sx="jsonRender.carouselTitle">
            {{ item.title }}
          </p>
          <p v-if="item.description" :sx="jsonRender.carouselDescription">
            {{ item.description }}
          </p>
        </div>
      </CarouselItem>
    </CarouselContent>
    <CarouselPrevious />
    <CarouselNext />
  </Carousel>
</template>
