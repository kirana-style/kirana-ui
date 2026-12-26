<script setup lang="ts">
import { DialogContent, DialogClose } from "@ui-sdk/vue/dialog"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { useLabels } from "../../../../lib/vue/labels-provider"
import { UisdkPart } from "../../../../lib/vue/uisdk-slot"
import { modalMotion } from "../../../../styles/overlay.styles"
import { dialog } from "../../../../styles/dialog.styles"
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
  <DialogOverlay />
  <UisdkPart
    :part="DialogContent"
    slot-name="dialog-content"
    tag="div"
    v-bind="attrs"
    :sx="[modalMotion, dialog.content, sx]"
  >
    <slot />
    <UisdkPart
      v-if="showCloseButton"
      :part="DialogClose"
      slot-name="dialog-close"
      tag="button"
      as-child
    >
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
    </UisdkPart>
  </UisdkPart>
</template>
