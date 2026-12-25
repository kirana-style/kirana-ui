<script setup lang="ts">
import { ColorPicker } from "@kirana-ui/vue/color-picker"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { useLabels } from "../../../../lib/vue/labels-provider"
import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
import { Button } from "../button"

defineOptions({ inheritAttrs: false })

/** A ghost icon Button that writes the colour in the next format: hex, then rgb, then hsl. */
const { label } = defineProps<{
  /** Its hidden name while it draws its icon: "Change the format". */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("colorPicker")
</script>

<template>
  <ColorPicker.FormatTrigger
    data-slot="color-picker-format-trigger"
    v-bind="attrs"
    as-child
  >
    <Button variant="ghost" size="icon" :sx="sx">
      <slot>
        <IconPlaceholder
          lucide="ArrowLeftRightIcon"
          tabler="IconArrowsLeftRight"
          hugeicons="ArrowDataTransferHorizontalIcon"
          phosphor="ArrowsLeftRightIcon"
          remixicon="RiArrowLeftRightLine"
        />
        <span :sx="visuallyHidden">{{ label ?? labels.format }}</span>
      </slot>
    </Button>
  </ColorPicker.FormatTrigger>
</template>
