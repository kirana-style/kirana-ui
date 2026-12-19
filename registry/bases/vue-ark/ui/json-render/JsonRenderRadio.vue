<script setup lang="ts">
import { computed, useId } from "vue"
import { Field, FieldError, FieldLabel } from "../field"
import { RadioGroup, RadioGroupItem } from "../radio-group"
import { elementProps, useChecks, useValue } from "./context"

const context = defineProps(elementProps<"Radio">())
const id = useId()
const options = computed(() => context.props.options.map(String))
const choice = useValue(
  () => context.props.value,
  () => context.bindings?.value,
  options.value[0] ?? ""
)
const field = useChecks(
  context.bindings?.value,
  context.props.checks,
  context.props.validateOn,
  "change"
)

function choose(next: string | null | undefined) {
  choice.set(next ?? "")
  field.on("change")
  context.emit("change")
}
</script>

<template>
  <Field :data-invalid="field.error.value ? true : undefined">
    <FieldLabel :id="id">{{ props.label }}</FieldLabel>
    <RadioGroup
      :name="props.name"
      :aria-labelledby="id"
      :model-value="choice.value.value"
      @update:model-value="choose"
    >
      <Field
        v-for="(option, index) in options"
        :key="option"
        orientation="horizontal"
      >
        <RadioGroupItem :id="`${id}-${index}`" :value="option" />
        <FieldLabel :for="`${id}-${index}`">{{ option }}</FieldLabel>
      </Field>
    </RadioGroup>
    <FieldError v-if="field.error.value">{{ field.error.value }}</FieldError>
  </Field>
</template>
