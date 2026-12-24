<script setup lang="ts">
import { Primitive } from "@kirana-ui/vue/primitive"
import { useSx } from "@kirana-style/core/vue"

import { sidebar } from "../../../../styles/sidebar.styles"

defineOptions({ inheritAttrs: false })

const { asChild = false, showOnHover = false } = defineProps<{
  asChild?: boolean | undefined
  showOnHover?: boolean | undefined
}>()
const { sx, attrs } = useSx()
</script>

<template>
  <Primitive
    as="button"
    data-slot="sidebar-menu-action"
    data-sidebar="menu-action"
    v-bind="attrs"
    :sx="[sidebar.menuAction, showOnHover && sidebar.menuActionOnHover, sx]"
    :as-child="asChild"
  >
    <slot />
  </Primitive>
</template>
