<script setup lang="ts">
import { MenuSubContent } from "@ui-sdk/vue/menu"
import { useSx } from "@kirana-style/core/vue"

import { UisdkPart } from "../../../../lib/vue/uisdk-slot"
import { menuPositioner, menuSurface } from "../../../../styles/menu.styles"
import { contextMenu } from "../../../../styles/context-menu.styles"
import { popupMotion } from "../../../../styles/overlay.styles"

defineOptions({ inheritAttrs: false })

// Base UI's placement, on the content, which places itself (no positioner: the positioner's
// styles join the content's).
const {
  side = "right",
  sideOffset,
  align,
  alignOffset = 4,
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
    :part="MenuSubContent"
    slot-name="context-menu-sub-content"
    tag="div"
    :side="side"
    :side-offset="sideOffset"
    :align="align"
    :align-offset="alignOffset"
    v-bind="attrs"
    :sx="[
      menuPositioner,
      popupMotion,
      menuSurface,
      contextMenu.content,
      contextMenu.subContent,
      sx,
    ]"
  >
    <slot />
  </UisdkPart>
</template>
