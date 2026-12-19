<script setup lang="ts">
import { useId } from "vue"
import { Field, FieldError, FieldLabel } from "../field"
import { Textarea } from "../textarea"
import { elementProps, useChecks, useValue } from "./context"

const context = defineProps(elementProps<"Textarea">())
const id = useId()
const text = useValue(
  () => context.props.value,
  () => context.bindings?.value,
  ""
)
const field = useChecks(
  context.bindings?.value,
  context.props.checks,
  context.props.validateOn,
  "blur"
)

function change(next: string | undefined) {
  text.set(next ?? "")
  field.on("change")
}
</script>

<template>
  <Field :data-invalid="field.error.value ? true : undefined">
    <FieldLabel :for="id">{{ props.label }}</FieldLabel>
    <Textarea
      :id="id"
      :name="props.name"
      :rows="props.rows ?? 3"
      :placeholder="props.placeholder ?? undefined"
      :model-value="text.value.value"
      :aria-invalid="field.error.value ? true : undefined"
      @update:model-value="change"
      @blur="field.on('blur')"
    />
    <FieldError v-if="field.error.value">{{ field.error.value }}</FieldError>
  </Field>
</template>
