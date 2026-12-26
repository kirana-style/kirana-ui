<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { useLabels } from "../../../../lib/vue/labels-provider"

defineOptions({ inheritAttrs: false })

const { label } = defineProps<{
  /** The navigation landmark's name, which a screen reader announces: "breadcrumb". */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("breadcrumb")
</script>

<template>
  <nav
    data-slot="breadcrumb"
    :aria-label="label ?? labels.label"
    v-bind="attrs"
    :sx="sx"
  >
    <slot />
  </nav>
</template>
