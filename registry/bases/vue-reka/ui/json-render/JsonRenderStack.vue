<script setup lang="ts">
import { computed } from "vue"
import { jsonRender } from "../../../../styles/json-render.styles"
import { elementProps } from "./context"

const context = defineProps(elementProps<"Stack">())
const direction = computed(() => context.props.direction ?? "vertical")
</script>

<template>
  <div
    :sx="
      jsonRender.stack({
        direction,
        gap: props.gap ?? 'md',
        align: props.align ?? (direction === 'vertical' ? 'stretch' : 'center'),
        justify: props.justify ?? 'start',
      })
    "
  >
    <slot />
  </div>
</template>
