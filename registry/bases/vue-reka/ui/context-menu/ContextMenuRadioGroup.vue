<script setup lang="ts">
import { ContextMenuRadioGroup } from "reka-ui"

const model = defineModel<string | undefined>()
</script>

<template>
  <ContextMenuRadioGroup
    v-bind="model === undefined ? {} : { modelValue: model }"
    data-slot="context-menu-radio-group"
    @update:model-value="model = $event as string"
  >
    <slot />
  </ContextMenuRadioGroup>
</template>
