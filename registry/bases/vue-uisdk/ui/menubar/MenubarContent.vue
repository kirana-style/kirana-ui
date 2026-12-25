<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { menubar } from "../../../../styles/menubar.styles"
import { DropdownMenuContent } from "../dropdown-menu"

defineOptions({ inheritAttrs: false })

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
const { sx, attrs } = useSx()
</script>

<template>
  <DropdownMenuContent
    data-slot="menubar-content"
    :side="side"
    :side-offset="sideOffset"
    :align="align"
    :align-offset="alignOffset"
    v-bind="attrs"
    :sx="[menubar.content, sx]"
  >
    <slot />
  </DropdownMenuContent>
</template>
