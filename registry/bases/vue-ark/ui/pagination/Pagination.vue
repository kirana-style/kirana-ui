<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { pagination } from "../../../../styles/pagination.styles"
import { useLabels } from "../../../../lib/vue/labels-provider"

defineOptions({ inheritAttrs: false })

const { label } = defineProps<{
  /** The navigation landmark's name, which a screen reader announces: "pagination". */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("pagination")
</script>

<template>
  <nav
    role="navigation"
    :aria-label="label ?? labels.label"
    data-slot="pagination"
    v-bind="attrs"
    :sx="[pagination.root, sx]"
  >
    <slot />
  </nav>
</template>
