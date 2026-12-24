<script setup lang="ts">
import { Input as InputPrimitive } from "@kirana-ui/vue/input"
import { useSx } from "@kirana-style/core/vue"

import { input } from "../../../../styles/input.styles"

defineOptions({ inheritAttrs: false })

// `v-model`, as on a native one. The value is held only while the caller holds it: an input no
// one holds keeps no copy of what was typed, so a part that writes into it (a combobox's chosen
// label) is not undone by the next render.
const { modelValue } = defineProps<{ modelValue?: string | undefined }>()
const emit = defineEmits<{ "update:modelValue": [value: string] }>()
const { sx, attrs } = useSx()
</script>

<template>
  <InputPrimitive
    data-slot="input"
    v-bind="attrs"
    :model-value="modelValue"
    @update:model-value="emit('update:modelValue', $event)"
    :sx="[input, sx]"
  />
</template>
