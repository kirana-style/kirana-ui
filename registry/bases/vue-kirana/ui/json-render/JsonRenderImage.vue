<script setup lang="ts">
import { jsonRender } from "../../../../styles/json-render.styles"
import { elementProps } from "./context"

defineProps(elementProps<"Image">())
</script>

<template>
  <img
    v-if="props.src"
    :src="props.src"
    :alt="props.alt"
    :width="props.width ?? undefined"
    :height="props.height ?? undefined"
    :sx="jsonRender.image"
  />
  <div
    v-else
    role="img"
    :aria-label="props.alt"
    :sx="jsonRender.imagePlaceholder"
    :style="{
      width: `${props.width ?? 80}px`,
      height: `${props.height ?? 60}px`,
    }"
  >
    {{ props.alt }}
  </div>
</template>
