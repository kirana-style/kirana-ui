<script setup lang="ts">
import { Primitive } from "@kirana-ui/vue/primitive"
import { useSx } from "@kirana-style/core/vue"

import { sidebar } from "../../../../styles/sidebar.styles"

defineOptions({ inheritAttrs: false })

const { asChild = false } = defineProps<{
  asChild?: boolean | undefined
}>()
const { sx, attrs } = useSx()
</script>

<template>
  <Primitive
    as="button"
    data-slot="sidebar-group-action"
    data-sidebar="group-action"
    v-bind="attrs"
    :sx="[sidebar.groupAction, sx]"
    :as-child="asChild"
  >
    <slot />
  </Primitive>
</template>
