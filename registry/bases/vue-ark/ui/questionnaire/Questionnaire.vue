<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { provideQuestionnaire } from "../../../../lib/vue/questionnaire"
import { questionnaire } from "../../../../styles/questionnaire.styles"

defineOptions({ inheritAttrs: false })

// Declared here, not imported: Vue resolves an imported props type through TypeScript's JavaScript
// API, which TypeScript 7 does not have.
type QuestionnaireItemDefinition = {
  choices?:
    | readonly { disabled?: boolean | undefined; value: string }[]
    | undefined
  disabled?: boolean | undefined
  name: string
  required?: boolean | undefined
}

const props = withDefaults(
  defineProps<{
    defaultItem?: string | undefined
    /** The active item, held by the caller (`v-model:item`). */
    item?: string | undefined
    items?: readonly QuestionnaireItemDefinition[] | undefined
    noValidate?: boolean | undefined
    shortcuts?: "letters" | "numbers" | undefined
  }>(),
  { noValidate: true }
)

const emit = defineEmits<{
  "update:item": [item: string]
  /** The form submitted, once every item is answered or skipped. */
  submit: [event: SubmitEvent]
  reset: [event: Event]
}>()

const { sx, attrs } = useSx()

const { questionnaire: logic, read } = provideQuestionnaire(() => ({
  defaultItem: props.defaultItem,
  item: props.item,
  items: props.items,
  noValidate: props.noValidate,
  onItemChange: (item: string) => emit("update:item", item),
  shortcuts: props.shortcuts,
}))
const attributes = read(() => logic.attributes())

const setForm = (element: unknown) =>
  logic.setForm(element as HTMLFormElement | null)
function onSubmit(event: Event) {
  if (logic.submit(event)) emit("submit", event as SubmitEvent)
}
function onReset(event: Event) {
  emit("reset", event)
  logic.reset(event)
}
</script>

<template>
  <form
    :ref="setForm"
    v-bind="{ ...attributes, 'data-slot': 'questionnaire', ...attrs }"
    :sx="[questionnaire.root, sx]"
    @keydown="logic.keyDown"
    @reset="onReset"
    @submit="onSubmit"
  >
    <slot />
  </form>
</template>
