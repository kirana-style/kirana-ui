<script setup lang="ts">
import { jsonRender } from "../../../../styles/json-render.styles"
import { Spinner } from "../spinner"
import { elementProps } from "./context"

defineProps(elementProps<"Spinner">())
</script>

<template>
  <div :sx="jsonRender.inline">
    <Spinner :sx="jsonRender.spinner({ size: props.size ?? 'md' })" />
    <span v-if="props.label" :sx="jsonRender.muted">{{ props.label }}</span>
  </div>
</template>
