<script setup lang="ts">
import { useCombobox } from "./context"

defineSlots<{ default?: ((values: any[]) => unknown) | undefined }>()
const { selected, label } = useCombobox()
</script>

<template>
  <!-- The selection, through the slot as Base UI's value calls its children; else its labels,
       from what the root mirrors as chosen. -->
  <slot v-bind="selected">{{ selected.map(label).join(", ") }}</slot>
</template>
