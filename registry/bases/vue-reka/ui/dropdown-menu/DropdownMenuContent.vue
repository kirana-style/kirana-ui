<script setup lang="ts">
import { DropdownMenuContent, DropdownMenuPortal, useDirection } from "reka-ui"
import { useSx } from "@kirana-style/core/vue"
import { computed } from "vue"

import { physicalSide } from "../../../../lib/placement"
import { dropdownMenu } from "../../../../styles/dropdown-menu.styles"
import { menuSurface } from "../../../../styles/menu.styles"
import { popupMotion } from "../../../../styles/overlay.styles"

defineOptions({ inheritAttrs: false })

// Base UI's placement, passed to Reka's content, whose sides are physical.
const {
  side = "bottom",
  sideOffset = 4,
  align = "start",
  alignOffset = 0,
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
const direction = useDirection()
const physical = computed(() => physicalSide(side, direction.value === "rtl"))
const { sx, attrs } = useSx()
</script>

<template>
  <DropdownMenuPortal>
    <DropdownMenuContent
      :loop="loop"
      data-slot="dropdown-menu-content"
      :side="physical"
      :side-offset="sideOffset"
      :align="align"
      :align-offset="alignOffset"
      v-bind="attrs"
      :sx="[popupMotion, menuSurface, dropdownMenu.content, sx]"
    >
      <slot />
    </DropdownMenuContent>
  </DropdownMenuPortal>
</template>
