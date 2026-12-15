<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { menubar } from "../../../../styles/menubar.styles"
import { DropdownMenuTrigger } from "../dropdown-menu"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
</script>

<template>
  <DropdownMenuTrigger
    data-slot="menubar-trigger"
    v-bind="attrs"
    :sx="[menubar.trigger, sx]"
  >
    <slot />
  </DropdownMenuTrigger>
</template>
