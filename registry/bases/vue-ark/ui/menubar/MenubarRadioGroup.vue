<script setup lang="ts">
import { DropdownMenuRadioGroup } from "../dropdown-menu"

const model = defineModel<string | undefined>()
</script>

<template>
  <DropdownMenuRadioGroup v-model="model" data-slot="menubar-radio-group">
    <slot />
  </DropdownMenuRadioGroup>
</template>
