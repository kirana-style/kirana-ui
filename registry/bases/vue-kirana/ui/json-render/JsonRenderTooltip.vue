<script setup lang="ts">
import { jsonRender } from "../../../../styles/json-render.styles"
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip"
import { elementProps } from "./context"

defineProps(elementProps<"Tooltip">())
</script>

<template>
  <Tooltip>
    <TooltipTrigger as-child>
      <span tabindex="0" :sx="jsonRender.hint">{{ props.text }}</span>
    </TooltipTrigger>
    <TooltipContent>{{ props.content }}</TooltipContent>
  </Tooltip>
</template>
