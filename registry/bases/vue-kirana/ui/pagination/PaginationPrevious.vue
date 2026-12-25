<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import PaginationLink from "./PaginationLink.vue"
import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { pagination } from "../../../../styles/pagination.styles"
import { useLabels } from "../../../../lib/vue/labels-provider"

defineOptions({ inheritAttrs: false })

const { text, label } = defineProps<{
  /** The words the link shows: "Previous". */
  text?: string | undefined
  /** The link's name, which a screen reader announces: "Go to previous page". */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("pagination")
</script>

<template>
  <PaginationLink
    :aria-label="label ?? labels.previousLabel"
    size="default"
    v-bind="attrs"
    :sx="[pagination.previous, sx]"
  >
    <IconPlaceholder
      lucide="ChevronLeftIcon"
      tabler="IconChevronLeft"
      hugeicons="ArrowLeft01Icon"
      phosphor="CaretLeftIcon"
      remixicon="RiArrowLeftSLine"
      data-icon="inline-start"
      :sx="pagination.flip"
    />
    <span :sx="pagination.text">{{ text ?? labels.previous }}</span>
  </PaginationLink>
</template>
