<script setup lang="ts">
import { computed } from "vue"
import { ToggleGroup, ToggleGroupItem } from "../toggle-group"
import { elementProps, useValue } from "./context"

const context = defineProps(elementProps<"ToggleGroup">())
const multiple = computed(() => context.props.type === "multiple")
const state = useValue(
  () => context.props.value,
  () => context.bindings?.value,
  multiple.value ? "" : (context.props.items[0]?.value ?? "")
)
const pressed = computed(() => state.value.value.split(",").filter(Boolean))

function change(next: string[]) {
  // One stays pressed in a single group, as json-render's own does.
  if (!multiple.value && next.length === 0) return
  state.set(next.join(","))
  context.emit("change")
}
</script>

<template>
  <ToggleGroup
    :multiple="multiple"
    :model-value="pressed"
    @update:model-value="change"
  >
    <ToggleGroupItem
      v-for="item in props.items"
      :key="item.value"
      :value="item.value"
    >
      {{ item.label }}
    </ToggleGroupItem>
  </ToggleGroup>
</template>
