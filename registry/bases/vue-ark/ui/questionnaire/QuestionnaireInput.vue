<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"
import { computed } from "vue"

import { useQuestionnaireInput } from "../../../../lib/vue/questionnaire"
import { input } from "../../../../styles/input.styles"
import { questionnaire } from "../../../../styles/questionnaire.styles"

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    defaultValue?: string | number | undefined
    disabled?: boolean | undefined
    type?:
      | "date"
      | "datetime-local"
      | "email"
      | "month"
      | "number"
      | "password"
      | "search"
      | "tel"
      | "text"
      | "time"
      | "url"
      | "week"
      | undefined
    /** Its value, held by the caller (`v-model:value`). */
    value?: string | number | undefined
  }>(),
  { disabled: false, type: "text" }
)

const emit = defineEmits<{ "update:value": [value: string] }>()

const { sx, attrs } = useSx()

const { input: answer, read } = useQuestionnaireInput(() => ({
  defaultValue: props.defaultValue,
  disabled: props.disabled,
  type: props.type,
  value: props.value,
}))
const attributes = read(() => answer.attributes())
/** A held value is bound; an own one is the element's, from its default. */
const held = computed(() =>
  props.value === undefined ? {} : { value: props.value }
)

const setElement = (element: unknown) =>
  answer.setElement(element as HTMLInputElement | null)
function onInput(event: Event) {
  emit("update:value", (event.target as HTMLInputElement).value)
  answer.input(event)
}
</script>

<template>
  <div data-slot="questionnaire-input-wrapper" :sx="questionnaire.inputWrapper">
    <input
      :ref="setElement"
      v-bind="{
        ...attributes,
        ...held,
        'data-slot': 'questionnaire-input',
        ...attrs,
      }"
      :sx="[input, questionnaire.input, sx]"
      @input="onInput"
    />
  </div>
</template>
