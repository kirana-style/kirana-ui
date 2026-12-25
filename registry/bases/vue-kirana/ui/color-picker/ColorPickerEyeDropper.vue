<script setup lang="ts">
import { ColorPicker } from "@kirana-ui/vue/color-picker"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { useLabels } from "../../../../lib/vue/labels-provider"
import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
import { Button } from "../button"

defineOptions({ inheritAttrs: false })

/** A ghost icon Button that picks a colour from the screen; hidden where the browser has no eye dropper. */
const { label } = defineProps<{
  /** Its hidden name while it draws its icon: "Pick a colour from the screen". */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("colorPicker")
</script>

<template>
  <ColorPicker.EyeDropperTrigger
    data-slot="color-picker-eye-dropper"
    v-bind="attrs"
    as-child
  >
    <Button variant="ghost" size="icon" :sx="sx">
      <slot>
        <IconPlaceholder
          lucide="PipetteIcon"
          tabler="IconColorPicker"
          hugeicons="PipetteIcon"
          phosphor="EyedropperIcon"
          remixicon="RiDropperLine"
        />
        <span :sx="visuallyHidden">{{ label ?? labels.eyeDropper }}</span>
      </slot>
    </Button>
  </ColorPicker.EyeDropperTrigger>
</template>
