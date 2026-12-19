<script setup lang="ts">
import { Button } from "../button"
import { ButtonGroup } from "../button-group"
import { elementProps, useValue } from "./context"

const context = defineProps(elementProps<"ButtonGroup">())
const selected = useValue(
  () => context.props.selected,
  () => context.bindings?.selected,
  context.props.buttons[0]?.value ?? ""
)

function choose(value: string) {
  selected.set(value)
  context.emit("change")
}
</script>

<template>
  <ButtonGroup>
    <Button
      v-for="button in props.buttons"
      :key="button.value"
      type="button"
      :variant="button.value === selected.value.value ? 'default' : 'outline'"
      :aria-pressed="button.value === selected.value.value"
      @click="choose(button.value)"
    >
      {{ button.label }}
    </Button>
  </ButtonGroup>
</template>
