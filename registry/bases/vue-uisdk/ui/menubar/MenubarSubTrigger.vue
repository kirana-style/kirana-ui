<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { menubar } from "../../../../styles/menubar.styles"
import { DropdownMenuSubTrigger } from "../dropdown-menu"

defineOptions({ inheritAttrs: false })

const { inset = false } = defineProps<{ inset?: boolean | undefined }>()
const { sx, attrs } = useSx()
</script>

<template>
  <DropdownMenuSubTrigger
    data-slot="menubar-sub-trigger"
    :inset="inset"
    v-bind="attrs"
    :sx="[menubar.inset, sx]"
  >
    <slot />
  </DropdownMenuSubTrigger>
</template>
