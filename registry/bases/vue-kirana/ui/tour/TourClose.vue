<script setup lang="ts">
import { Tour } from "@kirana-ui/vue/tour"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { useLabels } from "../../../../lib/vue/labels-provider"
import { dialog } from "../../../../styles/dialog.styles"
import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
import { Button } from "../button"

defineOptions({ inheritAttrs: false })

/** A ghost icon Button in the popup's corner that ends the tour. */
const { label } = defineProps<{
  /** Its hidden name while it draws its cross, which a screen reader announces: "Close". */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("tour")
</script>

<template>
  <Tour.Close data-slot="tour-close" v-bind="attrs" as-child>
    <Button variant="ghost" size="icon-sm" :sx="[dialog.close, sx]">
      <slot>
        <IconPlaceholder
          lucide="XIcon"
          tabler="IconX"
          hugeicons="Cancel01Icon"
          phosphor="XIcon"
          remixicon="RiCloseLine"
        />
        <span :sx="visuallyHidden">{{ label ?? labels.close }}</span>
      </slot>
    </Button>
  </Tour.Close>
</template>
