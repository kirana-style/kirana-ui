<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import PaginationLink from "./PaginationLink.vue"
import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { pagination } from "../../../../styles/pagination.styles"
import { useLabels } from "../../../../lib/vue/labels-provider"

defineOptions({ inheritAttrs: false })

const { text, label } = defineProps<{
  /** The words the link shows: "Next". */
  text?: string | undefined
  /** The link's name, which a screen reader announces: "Go to next page". */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("pagination")
</script>

<template>
  <PaginationLink
    :aria-label="label ?? labels.nextLabel"
    size="default"
    v-bind="attrs"
    :sx="[pagination.next, sx]"
  >
    <span :sx="pagination.text">{{ text ?? labels.next }}</span>
    <IconPlaceholder
      lucide="ChevronRightIcon"
      tabler="IconChevronRight"
      hugeicons="ArrowRight01Icon"
      phosphor="CaretRightIcon"
      remixicon="RiArrowRightSLine"
      data-icon="inline-end"
      :sx="pagination.flip"
    />
  </PaginationLink>
</template>
