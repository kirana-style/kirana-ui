<script setup lang="ts">
import { jsonRender } from "../../../../styles/json-render.styles"
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip"
import { elementProps } from "./context"

defineProps(elementProps<"Tooltip">())
</script>

<template>
  <Tooltip>
    <TooltipTrigger as-child>
      <!-- A focusable trigger takes an interactive role, so its text names it. -->
      <span role="button" tabindex="0" :sx="jsonRender.hint">
        {{ props.text }}
      </span>
    </TooltipTrigger>
    <TooltipContent>{{ props.content }}</TooltipContent>
  </Tooltip>
</template>
