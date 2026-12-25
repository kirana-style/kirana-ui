<script setup lang="ts">
// A row of its own, not DropdownMenu's: its check sits at the start.
import { MenuItemIndicator, MenuRadioItem } from "@ark-ui/vue"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { menuRowBase } from "../../../../styles/menu.styles"
import { menubar } from "../../../../styles/menubar.styles"

defineOptions({ inheritAttrs: false })

// Ark's required `value` is declared here and passed on, so a project's type checker sees it.
const {
  value,
  inset = false,
  closeOnSelect = false,
} = defineProps<{
  value: string
  inset?: boolean | undefined
  /** Closes the menu when chosen, as DropdownMenu's item; Base UI's stays open. */
  closeOnSelect?: boolean | undefined
}>()
const { sx, attrs } = useSx()
</script>

<template>
  <MenuRadioItem
    data-slot="menubar-radio-item"
    :close-on-select="closeOnSelect"
    :value="value"
    :data-inset="inset || undefined"
    v-bind="attrs"
    :sx="[menuRowBase, menubar.checkableRow, sx]"
  >
    <span :sx="menubar.indicator">
      <MenuItemIndicator>
        <IconPlaceholder
          lucide="CheckIcon"
          tabler="IconCheck"
          hugeicons="Tick02Icon"
          phosphor="CheckIcon"
          remixicon="RiCheckLine"
        />
      </MenuItemIndicator>
    </span>
    <slot />
  </MenuRadioItem>
</template>
