<script setup lang="ts">
import { TooltipTrigger } from "reka-ui"
</script>

<template>
  <!-- `type="button"`: with `as-child`, Reka's tooltip trigger gives the button in it no type, so it
       submits the form it sits in, where its popover's and dialog's triggers give it one. -->
  <TooltipTrigger type="button" data-slot="tooltip-trigger">
    <slot />
  </TooltipTrigger>
</template>
