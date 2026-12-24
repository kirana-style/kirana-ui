<script setup lang="ts">
import { Primitive } from "@kirana-ui/vue/primitive"
import { useSx } from "@kirana-style/core/vue"

import { sidebar } from "../../../../styles/sidebar.styles"

defineOptions({ inheritAttrs: false })

const {
  asChild = false,
  size = "md",
  isActive = false,
} = defineProps<{
  asChild?: boolean | undefined
  size?: "sm" | "md" | undefined
  isActive?: boolean | undefined
}>()
const { sx, attrs } = useSx()
</script>

<template>
  <Primitive
    as="a"
    data-slot="sidebar-menu-sub-button"
    data-sidebar="menu-sub-button"
    :data-size="size"
    :data-active="isActive ? '' : undefined"
    v-bind="attrs"
    :sx="[sidebar.menuSubButton, sx]"
    :as-child="asChild"
  >
    <slot />
  </Primitive>
</template>
