<script setup lang="ts">
// DropdownMenu's submenu trigger on Reka's menubar one, which the bar's arrow keys open rather
// than leave for the next menu.
import { MenubarSubTrigger } from "reka-ui"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { dropdownMenu } from "../../../../styles/dropdown-menu.styles"
import { menuRowBase, menuRowPadding } from "../../../../styles/menu.styles"
import { menubar } from "../../../../styles/menubar.styles"

defineOptions({ inheritAttrs: false })

const { inset = false } = defineProps<{ inset?: boolean | undefined }>()
const { sx, attrs } = useSx()
</script>

<template>
  <MenubarSubTrigger
    data-slot="menubar-sub-trigger"
    :data-inset="inset || undefined"
    v-bind="attrs"
    :sx="[
      menuRowBase,
      menuRowPadding,
      dropdownMenu.subTrigger,
      menubar.inset,
      sx,
    ]"
  >
    <slot />
    <IconPlaceholder
      lucide="ChevronRightIcon"
      tabler="IconChevronRight"
      hugeicons="ArrowRight01Icon"
      phosphor="CaretRightIcon"
      remixicon="RiArrowRightSLine"
      :sx="dropdownMenu.subTriggerIcon"
    />
  </MenubarSubTrigger>
</template>
