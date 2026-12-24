<script setup lang="ts">
import { Combobox } from "@kirana-ui/vue/combobox"
import { useSx } from "@kirana-style/core/vue"

import { combobox } from "../../../../styles/combobox.styles"
import { useCombobox } from "./context"

defineOptions({ inheritAttrs: false })

// Each item and its place, or nothing when the root has no items.
defineSlots<{
  default?:
    | ((props: { item: any; index: number } | Record<string, never>) => unknown)
    | undefined
}>()
const { sx, attrs } = useSx()
const { items, listed } = useCombobox()
</script>

<template>
  <!-- Each of the root's items through the slot, as Base UI's list calls its children with each;
       Kirana Primitives shows the ones that match what is typed. A root given no items (one whose
       rows a virtualizer draws) has the slot drawn once, as it is written. -->
  <Combobox.List
    data-slot="combobox-list"
    v-bind="attrs"
    :sx="[combobox.list, sx]"
  >
    <template v-if="listed">
      <template v-for="(item, index) in items" :key="index">
        <slot :item="item" :index="index" />
      </template>
    </template>
    <slot v-else />
  </Combobox.List>
</template>
