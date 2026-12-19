<script setup lang="ts">
import { computed } from "vue"
import { jsonRender } from "../../../../styles/json-render.styles"
import { elementProps } from "./context"

const context = defineProps(elementProps<"Text">())
const variant = computed(() => context.props.variant ?? "body")
</script>

<template>
  <code v-if="variant === 'code'" :sx="jsonRender.text({ variant })">
    {{ props.text }}
  </code>
  <p v-else :sx="jsonRender.text({ variant })">{{ props.text }}</p>
</template>
