<script setup lang="ts">
import { computed } from "vue"
import { jsonRender } from "../../../../styles/json-render.styles"
import { elementProps } from "./context"

const context = defineProps(elementProps<"Grid">())
const columns = computed(
  () =>
    String(Math.max(1, Math.min(6, Math.round(context.props.columns ?? 1)))) as
      | "1"
      | "2"
      | "3"
      | "4"
      | "5"
      | "6"
)
</script>

<template>
  <div :sx="jsonRender.grid({ columns, gap: props.gap ?? 'md' })">
    <slot />
  </div>
</template>
