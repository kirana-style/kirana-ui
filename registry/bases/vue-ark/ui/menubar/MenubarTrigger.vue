<script setup lang="ts">
// A row of the bar: the bar holds its tab stop (`bar.ts`).
import { useSx } from "@kirana-style/core/vue"

import { menubar } from "../../../../styles/menubar.styles"
import { DropdownMenuTrigger } from "../dropdown-menu"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
</script>

<template>
  <DropdownMenuTrigger
    data-slot="menubar-trigger"
    role="menuitem"
    v-bind="attrs"
    :sx="[menubar.trigger, sx]"
  >
    <slot />
  </DropdownMenuTrigger>
</template>
