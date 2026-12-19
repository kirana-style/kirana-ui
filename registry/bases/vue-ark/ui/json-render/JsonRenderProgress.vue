<script setup lang="ts">
import { computed } from "vue"
import { Progress, ProgressLabel, ProgressValue } from "../progress"
import { elementProps } from "./context"

const context = defineProps(elementProps<"Progress">())
// A share of 100, which the progress shows: `value` out of `max`.
const percent = computed(() =>
  Math.min(
    100,
    Math.max(0, (context.props.value / (context.props.max || 100)) * 100)
  )
)
</script>

<template>
  <Progress :value="percent">
    <ProgressLabel v-if="props.label">{{ props.label }}</ProgressLabel>
    <ProgressValue v-if="props.label" />
  </Progress>
</template>
