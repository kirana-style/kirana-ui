<script setup lang="ts">
import { jsonRender } from "../../../../styles/json-render.styles"
import { elementProps } from "./context"

const context = defineProps(elementProps<"Link">())

function press(event: MouseEvent) {
  const handle = context.on("press")
  if (handle.shouldPreventDefault) event.preventDefault()
  handle.emit()
}
</script>

<template>
  <a :href="props.href" :sx="jsonRender.link" @click="press">{{
    props.label
  }}</a>
</template>
