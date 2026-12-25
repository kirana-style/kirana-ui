<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { provideQuestionnaireChoice } from "../../../../lib/vue/questionnaire"
import { questionnaire } from "../../../../styles/questionnaire.styles"

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    value: string
    /** Its checked state, held by the caller, which follows `change`. */
    checked?: boolean | undefined
    defaultChecked?: boolean | undefined
    disabled?: boolean | undefined
  }>(),
  { checked: undefined, defaultChecked: false, disabled: false }
)

const emit = defineEmits<{
  /** Its input's `change`; a handler preventing it keeps the choice as it was. */
  change: [event: Event]
}>()

const { sx, attrs } = useSx()

const { choice, read } = provideQuestionnaireChoice(() => ({
  value: props.value,
  checked: props.checked,
  defaultChecked: props.defaultChecked,
  disabled: props.disabled,
}))
const attributes = read(() => choice.attributes())
const inputAttributes = read(() => choice.inputAttributes())
const shortcut = read(() => choice.state().shortcut)

const setInput = (element: unknown) =>
  choice.setElement(element as HTMLInputElement | null)
function onChange(event: Event) {
  emit("change", event)
  choice.change(event)
}
</script>

<template>
  <label
    v-bind="{ ...attributes, 'data-slot': 'questionnaire-choice', ...attrs }"
    :sx="[questionnaire.choice, sx]"
  >
    <input
      :ref="setInput"
      v-bind="{
        ...inputAttributes,
        'data-slot': 'questionnaire-choice-input',
      }"
      :sx="questionnaire.choiceInput"
      @change="onChange"
    />
    <span
      aria-hidden="true"
      data-slot="questionnaire-choice-indicator"
      :sx="questionnaire.indicator"
    >
      <span
        data-slot="questionnaire-choice-indicator-dot"
        :sx="[questionnaire.dot, questionnaire.dotDark]"
      />
      <IconPlaceholder
        data-slot="questionnaire-choice-indicator-check"
        lucide="CheckIcon"
        tabler="IconCheck"
        hugeicons="Tick02Icon"
        phosphor="CheckIcon"
        remixicon="RiCheckLine"
        :sx="questionnaire.check"
      />
    </span>
    <span data-slot="questionnaire-choice-label" :sx="questionnaire.label">
      <slot />
    </span>
    <span
      aria-hidden="true"
      :hidden="shortcut === null"
      :data-shortcut="shortcut ?? undefined"
      data-slot="questionnaire-choice-shortcut"
      :sx="questionnaire.shortcut"
      >{{ shortcut }}</span
    >
  </label>
</template>
