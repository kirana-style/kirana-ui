<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { menubar } from "../../../../styles/menubar.styles"
import { DropdownMenuLabel } from "../dropdown-menu"

defineOptions({ inheritAttrs: false })

const { inset = false } = defineProps<{ inset?: boolean | undefined }>()
const { sx, attrs } = useSx()
</script>

<template>
  <DropdownMenuLabel
    data-slot="menubar-label"
    :inset="inset"
    v-bind="attrs"
    :sx="[menubar.label, sx]"
  >
    <slot />
  </DropdownMenuLabel>
</template>
