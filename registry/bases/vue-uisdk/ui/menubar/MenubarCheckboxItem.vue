<script setup lang="ts">
// A row of its own, not DropdownMenu's: its check sits at the start.
import { MenuCheckboxItem, MenuItemIndicator } from "@ui-sdk/vue/menu"
import { useSx } from "@kirana-style/core/vue"
import { useId } from "vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { UisdkPart } from "../../../../lib/vue/uisdk-slot"
import { menuRowBase } from "../../../../styles/menu.styles"
import { menubar } from "../../../../styles/menubar.styles"

defineOptions({ inheritAttrs: false })

// `v-model:checked`, or `defaultChecked` for an item that keeps its own, as Base UI's.
const {
  value,
  defaultChecked,
  inset,
  closeOnSelect = false,
} = defineProps<{
  value?: string | undefined
  defaultChecked?: boolean | undefined
  inset?: boolean | undefined
  /** Closes the menu when chosen, as DropdownMenu's item; Base UI's stays open. */
  closeOnSelect?: boolean | undefined
}>()
// `null` while the caller keeps none: a boolean model would read an absent one as `false`.
const checked = defineModel<boolean | null>("checked", { default: null })
// Base UI's item needs no value; ui-sdk's names it within the menu.
const id = useId()

const { sx, attrs } = useSx()
</script>

<template>
  <UisdkPart
    :part="MenuCheckboxItem"
    slot-name="menubar-checkbox-item"
    tag="div"
    :close-on-select="closeOnSelect"
    :value="value ?? id"
    :default-checked="defaultChecked"
    :checked="checked ?? undefined"
    @update:checked="(next: boolean) => (checked = next)"
    :data-inset="inset || undefined"
    v-bind="attrs"
    :sx="[menuRowBase, menubar.checkableRow, menubar.checkboxRow, sx]"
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
