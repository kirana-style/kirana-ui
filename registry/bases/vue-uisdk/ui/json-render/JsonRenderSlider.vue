<script setup lang="ts">
import { useId } from "vue"
import { jsonRender } from "../../../../styles/json-render.styles"
import { Field, FieldLabel } from "../field"
import { Slider } from "../slider"
import { elementProps, useValue } from "./context"

const context = defineProps(elementProps<"Slider">())
const id = useId()
const min = context.props.min ?? 0
const amount = useValue(
  () => context.props.value,
  () => context.bindings?.value,
  min
)

function slide(next: number | number[] | undefined) {
  amount.set(Array.isArray(next) ? (next[0] ?? min) : (next ?? min))
  context.emit("change")
}
</script>

<template>
  <Field>
    <div v-if="props.label" :sx="jsonRender.row">
      <FieldLabel :id="id">{{ props.label }}</FieldLabel>
      <span :sx="jsonRender.muted">{{ amount.value.value }}</span>
    </div>
    <!-- A list of one: the slider draws a thumb per value, and takes a lone number as a range. -->
    <Slider
      :aria-labelledby="props.label ? id : undefined"
      :model-value="[amount.value.value]"
      :min="min"
      :max="props.max ?? 100"
      :step="props.step ?? 1"
      @update:model-value="slide"
    />
  </Field>
</template>
