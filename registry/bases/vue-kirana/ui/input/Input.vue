<script setup lang="ts">
import { Input as InputPrimitive } from "@kirana-ui/vue/input"
import { useSx } from "@kirana-style/core/vue"

import { input } from "../../../../styles/input.styles"

defineOptions({ inheritAttrs: false })

// `v-model`, as on a native one; the primitive binds the value only while the caller keeps one.
const model = defineModel<string>()
const { sx, attrs } = useSx()
</script>

<template>
  <InputPrimitive
    data-slot="input"
    v-bind="attrs"
    :model-value="model"
    @update:model-value="model = $event"
    :sx="[input, sx]"
  />
</template>
