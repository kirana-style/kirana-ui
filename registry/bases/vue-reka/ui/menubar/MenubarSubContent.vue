<script setup lang="ts">
// DropdownMenu's submenu popup on Reka's menubar one, whose arrow keys move along the bar too.
import { MenubarPortal, MenubarSubContent } from "reka-ui"
import { useSx } from "@kirana-style/core/vue"

import { dropdownMenu } from "../../../../styles/dropdown-menu.styles"
import { menuSurface } from "../../../../styles/menu.styles"
import { menubar } from "../../../../styles/menubar.styles"
import { popupMotion } from "../../../../styles/overlay.styles"

defineOptions({ inheritAttrs: false })

// Base UI's placement. Reka opens a submenu at the inline end, aligned to its start, whatever the
// `side` and `align` (Base UI's defaults): only the offsets reach it.
const { sideOffset = 0, alignOffset = -3 } = defineProps<{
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
  <MenubarPortal>
    <!-- The arrow keys go round the rows, as Base UI's do; Reka's stop at the last unless told. -->
    <MenubarSubContent
      data-slot="menubar-sub-content"
      loop
      :side-offset="sideOffset"
      :align-offset="alignOffset"
      v-bind="attrs"
      :sx="[
        popupMotion,
        menuSurface,
        dropdownMenu.subContent,
        menubar.subContent,
        sx,
      ]"
    >
      <slot />
    </MenubarSubContent>
  </MenubarPortal>
</template>
