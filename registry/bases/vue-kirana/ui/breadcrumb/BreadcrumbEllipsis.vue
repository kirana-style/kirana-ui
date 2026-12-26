<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { breadcrumb } from "../../../../styles/breadcrumb.styles"
import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { useLabels } from "../../../../lib/vue/labels-provider"
import { visuallyHidden } from "../../../../styles/visually-hidden.styles"

defineOptions({ inheritAttrs: false })

const { label } = defineProps<{
  /** The hidden text for the pages left out: "More". */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("breadcrumb")
</script>

<template>
  <span
    data-slot="breadcrumb-ellipsis"
    role="presentation"
    aria-hidden="true"
    v-bind="attrs"
    :sx="[breadcrumb.ellipsis, sx]"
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
