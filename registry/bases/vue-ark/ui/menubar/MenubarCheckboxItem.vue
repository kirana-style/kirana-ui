<script setup lang="ts">
// A row of its own, not DropdownMenu's: its check sits at the start.
import { MenuCheckboxItem, MenuItemIndicator } from "@ark-ui/vue"
import { useSx } from "@kirana-style/core/vue"
import { ref, useId } from "vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { menuRowBase } from "../../../../styles/menu.styles"
import { menubar } from "../../../../styles/menubar.styles"

defineOptions({ inheritAttrs: false })

// Ark names every item with `value`, which its select events report; one without it gets its own.
// `v-model:checked`, or `defaultChecked` for an item that keeps its own, as Base UI's.
const {
  value,
  defaultChecked = false,
  inset = false,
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
const own = ref(defaultChecked)
const { sx, attrs } = useSx()
const id = useId()
</script>

<template>
  <MenuCheckboxItem
    data-slot="menubar-checkbox-item"
    :close-on-select="closeOnSelect"
    :value="value ?? id"
    :checked="checked ?? own"
    @update:checked="(next: boolean) => ((own = next), (checked = next))"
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
  </MenuCheckboxItem>
</template>
