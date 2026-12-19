<script setup lang="ts">
import { useId } from "vue"
import { Field, FieldError, FieldLabel } from "../field"
import { Checkbox } from "../checkbox"
import { elementProps, useChecks, useValue } from "./context"

const context = defineProps(elementProps<"Checkbox">())
const id = useId()
const state = useValue(
  () => context.props.checked,
  () => context.bindings?.checked,
  false
)
const field = useChecks(
  context.bindings?.checked,
  context.props.checks,
  context.props.validateOn,
  "change"
)

function change(next: boolean | "indeterminate" | undefined) {
  state.set(next === true)
  field.on("change")
  context.emit("change")
}
</script>

<template>
  <Field
    orientation="horizontal"
    :data-invalid="field.error.value ? true : undefined"
  >
    <Checkbox
      :id="id"
      :name="props.name"
      :checked="state.value.value"
      :aria-invalid="field.error.value ? true : undefined"
      @update:checked="change"
    />
    <FieldLabel :for="id">{{ props.label }}</FieldLabel>
    <FieldError v-if="field.error.value">{{ field.error.value }}</FieldError>
  </Field>
</template>
