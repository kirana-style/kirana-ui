<script setup lang="ts">
import { TooltipContent, TooltipArrow } from "@ui-sdk/vue/tooltip"
import { useSx } from "@kirana-style/core/vue"

import { UisdkPart } from "../../../../lib/vue/uisdk-slot"
import { tooltip } from "../../../../styles/tooltip.styles"
import { popupMotion } from "../../../../styles/overlay.styles"

defineOptions({ inheritAttrs: false })

// Base UI's placement, on the content, which places itself (no positioner: the positioner's
// styles join the content's).
const {
  side = "top",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
} = defineProps<{
  // Declared here, not imported: Vue resolves an imported props type through TypeScript's
  // JavaScript API, which TypeScript 7 does not have.
  side?:
    | "top"
    | "right"
    | "bottom"
    | "left"
    | "inline-start"
    | "inline-end"
    | undefined
  sideOffset?: number | undefined
  align?: "start" | "center" | "end" | undefined
  alignOffset?: number | undefined
}>()
const { sx, attrs } = useSx()
</script>

<template>
  <UisdkPart
    :part="TooltipContent"
    slot-name="tooltip-content"
    tag="div"
    :side="side"
    :side-offset="sideOffset"
    :align="align"
    :align-offset="alignOffset"
    v-bind="attrs"
    :sx="[tooltip.positioner, popupMotion, tooltip.content, sx]"
  >
    <slot />
    <TooltipArrow :sx="tooltip.arrow" />
  </UisdkPart>
</template>
