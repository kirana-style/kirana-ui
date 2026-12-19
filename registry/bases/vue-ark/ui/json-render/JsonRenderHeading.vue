<script setup lang="ts">
import { computed } from "vue"
import { jsonRender } from "../../../../styles/json-render.styles"
import { elementProps } from "./context"

const context = defineProps(elementProps<"Heading">())
const level = computed(() => context.props.level ?? "h2")
</script>

<template>
  <h1 v-if="level === 'h1'" :sx="jsonRender.heading({ level })">
    {{ props.text }}
  </h1>
  <h3 v-else-if="level === 'h3'" :sx="jsonRender.heading({ level })">
    {{ props.text }}
  </h3>
  <h4 v-else-if="level === 'h4'" :sx="jsonRender.heading({ level })">
    {{ props.text }}
  </h4>
  <h2 v-else :sx="jsonRender.heading({ level })">{{ props.text }}</h2>
</template>
