<script setup lang="ts">
import { jsonRender } from "../../../../styles/json-render.styles"
import { Skeleton } from "../skeleton"
import { elementProps } from "./context"

defineProps(elementProps<"Skeleton">())
</script>

<template>
  <Skeleton
    :sx="props.rounded ? jsonRender.round : undefined"
    :style="{ width: props.width ?? '100%', height: props.height ?? '1.25rem' }"
  />
</template>
