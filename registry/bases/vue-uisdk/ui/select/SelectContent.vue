<script setup lang="ts">
import { SelectContent, SelectList } from "@ui-sdk/vue/select"
import { useSx } from "@kirana-style/core/vue"

import { UisdkPart } from "../../../../lib/vue/uisdk-slot"
import { menuPositioner, menuSurface } from "../../../../styles/menu.styles"
import { popupMotion } from "../../../../styles/overlay.styles"
import { select } from "../../../../styles/select.styles"
import SelectScrollButton from "./SelectScrollButton.vue"

defineOptions({ inheritAttrs: false })

/**
 * The list. ui-sdk's content places itself (no positioner: its styles join the content's). Base
 * UI's `alignItemWithTrigger`, which opens the list with its chosen item over the trigger, is not
 * passed on: it opens beside the trigger, with the popup's motion (`data-align-trigger="false"`).
 */
const {
  side = "bottom",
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
  alignItemWithTrigger?: boolean | undefined
}>()
const { sx, attrs } = useSx()
</script>

<template>
  <UisdkPart
    :part="SelectContent"
    slot-name="select-content"
    tag="div"
    :data-align-trigger="false"
    :side="side"
    :side-offset="sideOffset"
    :align="align"
    :align-offset="alignOffset"
    v-bind="attrs"
    :sx="[
      menuPositioner,
      popupMotion,
      menuSurface,
      select.content,
      select.popover,
      sx,
    ]"
  >
    <SelectScrollButton direction="up" />
    <!-- ui-sdk's list part: the list box inside the popup, as Base UI's List is. It scrolls, not the popup, so the scroll arrows and the popup's edges stay where they are. -->
    <UisdkPart
      :part="SelectList"
      slot-name="select-list"
      tag="div"
      :sx="select.list"
    >
      <slot />
    </UisdkPart>
    <SelectScrollButton direction="down" />
  </UisdkPart>
</template>
