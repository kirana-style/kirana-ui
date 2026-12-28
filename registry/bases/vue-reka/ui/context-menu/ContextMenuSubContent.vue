<script setup lang="ts">
import { ContextMenuPortal, ContextMenuSubContent } from "reka-ui"
import { useSx } from "@kirana-style/core/vue"

import { contextMenu } from "../../../../styles/context-menu.styles"
import { menuSurface } from "../../../../styles/menu.styles"
import { popupMotion } from "../../../../styles/overlay.styles"

defineOptions({ inheritAttrs: false })

// Base UI's placement. Reka opens a submenu at the inline end, aligned to its start, whatever the
// `side` and `align` (Base UI's defaults): only the offsets reach it.
const {
  sideOffset = 0,
  alignOffset = 4,
  loop = true,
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
  /** Whether the arrow keys go round from the last item to the first, as Base UI's menus do. */
  loop?: boolean | undefined
}>()
const { sx, attrs } = useSx()
</script>

<template>
  <ContextMenuPortal>
    <ContextMenuSubContent
      :loop="loop"
      data-slot="context-menu-sub-content"
      :side-offset="sideOffset"
      :align-offset="alignOffset"
      :collision-padding="5"
      v-bind="attrs"
      :sx="[
        popupMotion,
        menuSurface,
        contextMenu.content,
        contextMenu.subContent,
        sx,
      ]"
    >
      <slot />
    </ContextMenuSubContent>
  </ContextMenuPortal>
</template>
