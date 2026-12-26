<script setup lang="ts">
import { ColorPicker } from "@kirana-ui/vue/color-picker"
import { useSx } from "@kirana-style/core/vue"

import { useLabels } from "../../../../lib/vue/labels-provider"
import { colorPicker } from "../../../../styles/color-picker.styles"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
const labels = useLabels("colorPicker")
</script>

<template>
  <ColorPicker.AreaThumb
    data-slot="color-picker-area-thumb"
    :aria-label="labels.area"
    :aria-roledescription="labels.areaThumb"
    v-bind="attrs"
    :sx="[colorPicker.areaThumb, sx]"
  />
</template>
