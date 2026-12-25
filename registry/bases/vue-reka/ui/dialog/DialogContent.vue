<script setup lang="ts">
import { DialogClose, DialogContent, DialogPortal } from "reka-ui"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { useLabels } from "../../../../lib/vue/labels-provider"
import { dialog } from "../../../../styles/dialog.styles"
import { modalMotion } from "../../../../styles/overlay.styles"
import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
import { Button } from "../button"
import DialogOverlay from "./DialogOverlay.vue"

defineOptions({ inheritAttrs: false })

const { showCloseButton = true, closeLabel } = defineProps<{
  showCloseButton?: boolean | undefined
  /** The close button's name, which a screen reader announces: "Close". */
  closeLabel?: string | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("dialog")
</script>

<template>
  <DialogPortal>
    <DialogOverlay />
    <DialogContent
      data-slot="dialog-content"
      v-bind="attrs"
      :sx="[modalMotion, dialog.content, sx]"
    >
      <slot />
      <DialogClose v-if="showCloseButton" data-slot="dialog-close" as-child>
        <Button variant="ghost" size="icon-sm" :sx="dialog.close">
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
