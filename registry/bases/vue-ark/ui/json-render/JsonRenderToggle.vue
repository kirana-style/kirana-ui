<script setup lang="ts">
import { Toggle } from "../toggle"
import { elementProps, useValue } from "./context"

const context = defineProps(elementProps<"Toggle">())
const state = useValue(
  () => context.props.pressed,
  () => context.bindings?.pressed,
  false
)

function change(next: boolean | undefined) {
  state.set(next === true)
  context.emit("change")
}
</script>

<template>
  <Toggle
    :variant="props.variant ?? 'default'"
    :pressed="state.value.value"
    @update:pressed="change"
  >
    {{ props.label }}
  </Toggle>
</template>
