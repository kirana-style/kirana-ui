<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { input } from "../../../../styles/input.styles"

defineOptions({ inheritAttrs: false })

// `v-model`, as on a native one. The value is bound only while the caller holds it: an input no
// one holds keeps no copy of what was typed, so a part that writes into it (a combobox's chosen
// label) is not undone by the next render.
const { modelValue } = defineProps<{ modelValue?: string | undefined }>()
const emit = defineEmits<{ "update:modelValue": [value: string] }>()
const { sx, attrs } = useSx()
</script>

<template>
  <input
    data-slot="input"
    v-bind="modelValue === undefined ? attrs : { ...attrs, value: modelValue }"
    @input="
      emit('update:modelValue', ($event.target as HTMLInputElement).value)
    "
    :sx="[input, sx]"
  />
</template>
