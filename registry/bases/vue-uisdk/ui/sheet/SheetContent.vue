<script setup lang="ts">
import { DialogContent, DialogClose } from "@ui-sdk/vue/dialog"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { useLabels } from "../../../../lib/vue/labels-provider"
import { UisdkPart } from "../../../../lib/vue/uisdk-slot"
import { sheet } from "../../../../styles/sheet.styles"
import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
import { Button } from "../button"
import SheetOverlay from "./SheetOverlay.vue"

defineOptions({ inheritAttrs: false })

const {
  side = "right",
  showCloseButton = true,
  closeLabel,
} = defineProps<{
  side?: "top" | "right" | "bottom" | "left" | undefined
  showCloseButton?: boolean | undefined
  /** The close button's name, which a screen reader announces: "Close". */
  closeLabel?: string | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("sheet")
</script>

<template>
  <SheetOverlay />
  <UisdkPart
    :part="DialogContent"
    slot-name="sheet-content"
    tag="div"
    :data-side="side"
    v-bind="attrs"
    :sx="[sheet.content, sheet.side[side], sx]"
  >
    <slot />
    <UisdkPart
      v-if="showCloseButton"
      :part="DialogClose"
      slot-name="sheet-close"
      tag="button"
      as-child
    >
      <Button variant="ghost" size="icon-sm" :sx="sheet.close">
        <IconPlaceholder
          lucide="XIcon"
          tabler="IconX"
          hugeicons="Cancel01Icon"
          phosphor="XIcon"
          remixicon="RiCloseLine"
        />
        <span :sx="visuallyHidden">{{ closeLabel ?? labels.close }}</span>
      </Button>
    </UisdkPart>
  </UisdkPart>
</template>
