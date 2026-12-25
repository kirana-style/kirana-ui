<script setup lang="ts">
// DropdownMenu's popup on Reka's menubar content, which moves to the next menu on the arrow keys.
import { MenubarContent, MenubarPortal, useDirection } from "reka-ui"
import { useSx } from "@kirana-style/core/vue"
import { computed } from "vue"

import { physicalSide } from "../../../../lib/placement"
import { dropdownMenu } from "../../../../styles/dropdown-menu.styles"
import { menuSurface } from "../../../../styles/menu.styles"
import { menubar } from "../../../../styles/menubar.styles"
import { popupMotion } from "../../../../styles/overlay.styles"

defineOptions({ inheritAttrs: false })

// Base UI's placement, passed to Reka's content, whose sides are physical.
const {
  side = "bottom",
  sideOffset = 8,
  align = "start",
  alignOffset = -4,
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
const direction = useDirection()
const physical = computed(() => physicalSide(side, direction.value === "rtl"))
const { sx, attrs } = useSx()
</script>

<template>
  <MenubarPortal>
    <!-- The arrow keys go round the rows, as Base UI's do; Reka's stop at the last unless told. -->
    <MenubarContent
      data-slot="menubar-content"
      loop
      :side="physical"
      :side-offset="sideOffset"
      :align="align"
      :align-offset="alignOffset"
      v-bind="attrs"
      :sx="[
        popupMotion,
        menuSurface,
        dropdownMenu.content,
        menubar.content,
        sx,
      ]"
    >
      <slot />
    </MenubarContent>
  </MenubarPortal>
</template>
