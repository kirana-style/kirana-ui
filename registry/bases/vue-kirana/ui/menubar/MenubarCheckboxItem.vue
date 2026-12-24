<script setup lang="ts">
// A row of its own, not DropdownMenu's: its check sits at the start.
import { Menu } from "@kirana-ui/vue/menu"
import { useSx } from "@kirana-style/core/vue"
import { ref } from "vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { menuRowBase } from "../../../../styles/menu.styles"
import { menubar } from "../../../../styles/menubar.styles"

defineOptions({ inheritAttrs: false })

// `v-model:checked`, or `defaultChecked` for an item that keeps its own, as Base UI's.
const {
  defaultChecked = false,
  inset = false,
  closeOnSelect = false,
} = defineProps<{
  defaultChecked?: boolean | undefined
  inset?: boolean | undefined
  /** Closes the menu when chosen, as DropdownMenu's item; Base UI's stays open. */
  closeOnSelect?: boolean | undefined
}>()
// `null` while the caller keeps none: a boolean model would read an absent one as `false`.
const checked = defineModel<boolean | null>("checked", { default: null })
const own = ref(defaultChecked)
const { sx, attrs } = useSx()
</script>

<template>
  <!-- Stays open when chosen, as Base UI's, unless `close-on-select`. -->
  <Menu.CheckboxItem
    data-slot="menubar-checkbox-item"
    :checked="checked ?? own"
    :data-inset="inset || undefined"
    v-bind="attrs"
    :sx="[menuRowBase, menubar.checkableRow, menubar.checkboxRow, sx]"
    :close-on-click="closeOnSelect"
    @checked-change="(next: boolean) => ((own = next), (checked = next))"
  >
    <span :sx="menubar.indicator">
      <Menu.CheckboxItemIndicator>
        <IconPlaceholder
          lucide="CheckIcon"
          tabler="IconCheck"
          hugeicons="Tick02Icon"
          phosphor="CheckIcon"
          remixicon="RiCheckLine"
        />
      </Menu.CheckboxItemIndicator>
    </span>
    <slot />
  </Menu.CheckboxItem>
</template>
