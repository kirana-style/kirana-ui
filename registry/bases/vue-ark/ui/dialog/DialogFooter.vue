<script setup lang="ts">
import { DialogCloseTrigger } from "@ark-ui/vue"
import { useSx } from "@kirana-style/core/vue"

import { useLabels } from "../../../../lib/vue/labels-provider"
import { dialog } from "../../../../styles/dialog.styles"
import { Button } from "../button"

defineOptions({ inheritAttrs: false })

const { showCloseButton = false, closeLabel } = defineProps<{
  showCloseButton?: boolean | undefined
  /** The close button's text: "Close". */
  closeLabel?: string | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("dialog")
</script>

<template>
  <div data-slot="dialog-footer" v-bind="attrs" :sx="[dialog.footer, sx]">
    <slot />
    <DialogCloseTrigger v-if="showCloseButton" as-child>
      <Button variant="outline">{{ closeLabel ?? labels.close }}</Button>
    </DialogCloseTrigger>
  </div>
</template>
