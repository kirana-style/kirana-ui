<script setup lang="ts">
import { useId } from "vue"
import { Field, FieldError, FieldLabel } from "../field"
import { Input } from "../input"
import { elementProps, useChecks, useValue } from "./context"

const context = defineProps(elementProps<"Input">())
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

function blur() {
  field.on("blur")
  context.emit("blur")
}
</script>

<template>
  <Field :data-invalid="field.error.value ? true : undefined">
    <FieldLabel :for="id">{{ props.label }}</FieldLabel>
    <Input
      :id="id"
      :name="props.name"
      :type="props.type ?? 'text'"
      :placeholder="props.placeholder ?? undefined"
      :model-value="text.value.value"
      :aria-invalid="field.error.value ? true : undefined"
      @update:model-value="change"
      @keydown.enter="emit('submit')"
      @focus="emit('focus')"
      @blur="blur"
    />
    <FieldError v-if="field.error.value">{{ field.error.value }}</FieldError>
  </Field>
</template>
