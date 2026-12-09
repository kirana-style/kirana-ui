<script setup lang="ts">
/**
 * Base UI's `ScrollUpArrow` and `ScrollDownArrow`, as ui-sdk's arrows: at the popup's top or bottom
 * while the list can scroll that way (ui-sdk hides it otherwise), scrolling it while the pointer
 * rests on it. `SelectContent` mounts one per direction.
 */
import { SelectScrollDownArrow, SelectScrollUpArrow } from "@ui-sdk/vue/select"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { UisdkPart } from "../../../../lib/vue/uisdk-slot"
import { select } from "../../../../styles/select.styles"

defineOptions({ inheritAttrs: false })

const { direction } = defineProps<{ direction: "up" | "down" }>()
const { sx, attrs } = useSx()
</script>

<template>
  <UisdkPart
    :part="direction === 'up' ? SelectScrollUpArrow : SelectScrollDownArrow"
    :slot-name="
      direction === 'up'
        ? 'select-scroll-up-button'
        : 'select-scroll-down-button'
    "
    tag="div"
    v-bind="attrs"
    :sx="[
      select.scrollButton,
      direction === 'up' ? select.scrollUp : select.scrollDown,
      sx,
    ]"
  >
    <IconPlaceholder
      v-if="direction === 'up'"
      lucide="ChevronUpIcon"
      tabler="IconChevronUp"
      hugeicons="ArrowUp01Icon"
      phosphor="CaretUpIcon"
      remixicon="RiArrowUpSLine"
    />
    <IconPlaceholder
      v-else
      lucide="ChevronDownIcon"
      tabler="IconChevronDown"
      hugeicons="ArrowDown01Icon"
      phosphor="CaretDownIcon"
      remixicon="RiArrowDownSLine"
    />
  </UisdkPart>
</template>
