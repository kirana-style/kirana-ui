<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { menubar } from "../../../../styles/menubar.styles"
import { DropdownMenuItem } from "../dropdown-menu"

defineOptions({ inheritAttrs: false })

const { inset = false, variant = "default" } = defineProps<{
  inset?: boolean | undefined
  variant?: "default" | "destructive" | undefined
}>()
const { sx, attrs } = useSx()
</script>

<template>
  <DropdownMenuItem
    data-slot="menubar-item"
    :inset="inset"
    :variant="variant"
    v-bind="attrs"
    :sx="[menubar.item, menubar.inset, sx]"
  >
    <slot />
  </DropdownMenuItem>
</template>
