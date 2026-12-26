<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { pagination } from "../../../../styles/pagination.styles"
import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
import { useLabels } from "../../../../lib/vue/labels-provider"

defineOptions({ inheritAttrs: false })

const { label } = defineProps<{
  /** The hidden text for the pages left out: "More pages". */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("pagination")
</script>

<template>
  <span
    aria-hidden="true"
    data-slot="pagination-ellipsis"
    v-bind="attrs"
    :sx="[pagination.ellipsis, sx]"
  >
    <IconPlaceholder
      lucide="MoreHorizontalIcon"
      tabler="IconDots"
      hugeicons="MoreHorizontalCircle01Icon"
      phosphor="DotsThreeIcon"
      remixicon="RiMoreLine"
    />
    <span :sx="visuallyHidden">{{ label ?? labels.more }}</span>
  </span>
</template>
