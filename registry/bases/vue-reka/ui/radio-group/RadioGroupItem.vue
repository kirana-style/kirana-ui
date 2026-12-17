<script setup lang="ts">
import { RadioGroupIndicator, RadioGroupItem } from "reka-ui"
import { useSx } from "@kirana-style/core/vue"

import { radioGroup } from "../../../../styles/radio-group.styles"

defineOptions({ inheritAttrs: false })

// Reka's required `value`, declared here and passed on. The item is the radio itself, so its `id`
// is the one a `<Label for>` beside it names, and an `aria-invalid` lands on it.
const { value } = defineProps<{ value: string }>()
const { sx, attrs } = useSx()
</script>

<template>
  <RadioGroupItem
    data-slot="radio-group-item"
    :value="value"
    v-bind="attrs"
    :sx="[radioGroup.item, sx]"
  >
    <RadioGroupIndicator as-child>
      <span data-slot="radio-group-indicator" :sx="radioGroup.indicator">
        <span :sx="radioGroup.dot" />
      </span>
    </RadioGroupIndicator>
  </RadioGroupItem>
</template>
