<script setup lang="ts">
import { DialogClose, DialogContent, DialogPortal } from "reka-ui"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { useLabels } from "../../../../lib/vue/labels-provider"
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
  <DialogPortal>
    <SheetOverlay />
    <DialogContent
      data-slot="sheet-content"
      :data-side="side"
      v-bind="attrs"
      :sx="[sheet.content, sheet.side[side], sx]"
    >
      <slot />
      <DialogClose v-if="showCloseButton" data-slot="sheet-close" as-child>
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
      </DialogClose>
    </DialogContent>
  </DialogPortal>
</template>
