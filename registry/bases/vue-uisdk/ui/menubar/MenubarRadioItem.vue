<script setup lang="ts">
// A row of its own, not DropdownMenu's: its check sits at the start.
import { MenuItemIndicator, MenuRadioItem } from "@ui-sdk/vue/menu"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { UisdkPart } from "../../../../lib/vue/uisdk-slot"
import { menuRowBase } from "../../../../styles/menu.styles"
import { menubar } from "../../../../styles/menubar.styles"

defineOptions({ inheritAttrs: false })

// The item's required `value`, declared here and passed on, so a project's type checker sees it.
const {
  value,
  inset,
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
  <UisdkPart
    :part="MenuRadioItem"
    slot-name="menubar-radio-item"
    tag="div"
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
  </UisdkPart>
</template>
