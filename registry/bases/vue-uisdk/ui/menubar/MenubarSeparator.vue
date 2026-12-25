<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { menubar } from "../../../../styles/menubar.styles"
import { DropdownMenuSeparator } from "../dropdown-menu"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
</script>

<template>
  <DropdownMenuSeparator
    data-slot="menubar-separator"
    v-bind="attrs"
    :sx="[menubar.separator, sx]"
  />
</template>
