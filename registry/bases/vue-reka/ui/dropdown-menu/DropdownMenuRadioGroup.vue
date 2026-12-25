<script setup lang="ts">
import { DropdownMenuRadioGroup } from "reka-ui"

const model = defineModel<string | undefined>()
</script>

<template>
  <DropdownMenuRadioGroup
    v-bind="model === undefined ? {} : { modelValue: model }"
    data-slot="dropdown-menu-radio-group"
    @update:model-value="model = $event as string"
  >
    <slot />
  </DropdownMenuRadioGroup>
</template>
