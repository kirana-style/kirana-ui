<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { menubar } from "../../../../styles/menubar.styles"
import { DropdownMenuSubContent } from "../dropdown-menu"

defineOptions({ inheritAttrs: false })

// `side`, `align` and their offsets go to DropdownMenu's submenu, whose defaults are the bar's too.
const { sx, attrs } = useSx()
</script>

<template>
  <DropdownMenuSubContent
    data-slot="menubar-sub-content"
    v-bind="attrs"
    :sx="[menubar.subContent, sx]"
  >
    <slot />
  </DropdownMenuSubContent>
</template>
