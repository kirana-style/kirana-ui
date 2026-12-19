<script setup lang="ts">
import { Badge } from "../badge"
import { elementProps } from "./context"

defineProps(elementProps<"Badge">())
</script>

<template>
  <Badge :variant="props.variant ?? 'default'">{{ props.text }}</Badge>
</template>
