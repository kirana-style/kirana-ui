<script setup lang="ts">
// A row of its own, not DropdownMenu's: its check sits at the start.
import { Menu } from "@kirana-ui/vue/menu"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { menuRowBase } from "../../../../styles/menu.styles"
import { menubar } from "../../../../styles/menubar.styles"

defineOptions({ inheritAttrs: false })

// The item's required `value`, declared here and passed on, so a project's type checker sees it.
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
  <!-- Stays open when chosen, as Base UI's, unless `close-on-select`. -->
  <Menu.RadioItem
    data-slot="menubar-radio-item"
    :value="value"
    :data-inset="inset || undefined"
    v-bind="attrs"
    :sx="[menuRowBase, menubar.checkableRow, sx]"
    :close-on-click="closeOnSelect"
  >
    <span :sx="menubar.indicator">
      <Menu.RadioItemIndicator>
        <IconPlaceholder
          lucide="CheckIcon"
          tabler="IconCheck"
          hugeicons="Tick02Icon"
          phosphor="CheckIcon"
          remixicon="RiCheckLine"
        />
      </Menu.RadioItemIndicator>
    </span>
    <slot />
  </Menu.RadioItem>
</template>
