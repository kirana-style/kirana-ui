<script setup lang="ts">
import { computed, useId } from "vue"

import { useLabels } from "../../../../lib/vue/labels-provider"
import { Field, FieldError, FieldLabel } from "../field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../select"
import { elementProps, useChecks, useValue } from "./context"

const context = defineProps(elementProps<"Select">())
const labels = useLabels("jsonRender")
const id = useId()
const options = computed(() => context.props.options.map(String))
const items = computed(() =>
  options.value.map((option) => ({ label: option, value: option }))
)
const choice = useValue(
  () => context.props.value,
  () => context.bindings?.value,
  ""
)
const field = useChecks(
  context.bindings?.value,
  context.props.checks,
  context.props.validateOn,
  "change"
)

function choose(next: string | string[] | null | undefined) {
  choice.set(next == null ? "" : String(next))
  field.on("change")
  context.emit("change")
}
</script>

<template>
  <Field :data-invalid="field.error.value ? true : undefined">
    <FieldLabel :for="id">{{ props.label }}</FieldLabel>
    <Select
      :name="props.name"
      :items="items"
      :model-value="choice.value.value || null"
      @update:model-value="choose"
    >
      <SelectTrigger
        :id="id"
        :aria-invalid="field.error.value ? true : undefined"
      >
        <SelectValue
          :placeholder="props.placeholder ?? labels.selectPlaceholder"
        />
      </SelectTrigger>
      <SelectContent>
        <SelectItem v-for="option in options" :key="option" :value="option">
          {{ option }}
        </SelectItem>
      </SelectContent>
    </Select>
    <FieldError v-if="field.error.value">{{ field.error.value }}</FieldError>
  </Field>
</template>
