<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"
import { computed } from "vue"

import { provideQuestionnaireItem } from "../../../../lib/vue/questionnaire"
import { questionnaire } from "../../../../styles/questionnaire.styles"

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    name: string
    disabled?: boolean | undefined
    /** The caller's own verdict, as a schema's. */
    invalid?: boolean | undefined
    multiple?: boolean | undefined
    required?: boolean | undefined
  }>(),
  { disabled: false, invalid: false, multiple: false, required: false }
)

const emit = defineEmits<{
  statusChange: [status: "unanswered" | "answered" | "skipped"]
}>()

const { sx, attrs } = useSx()

const { read, item } = provideQuestionnaireItem("QuestionnaireItem", () => ({
  name: props.name,
  disabled: props.disabled,
  invalid: props.invalid,
  multiple: props.multiple,
  required: props.required,
  onStatusChange: (status) => emit("statusChange", status),
}))

/** The caller's own description and shortcuts join the item's. */
const rest = computed(() => {
  const {
    "aria-describedby": _describedBy,
    "aria-keyshortcuts": _keyShortcuts,
    ...others
  } = attrs.value
  return others
})
const attributes = read(() =>
  item.attributes({
    describedBy: attrs.value["aria-describedby"] as string | undefined,
    keyShortcuts: attrs.value["aria-keyshortcuts"] as string | undefined,
  })
)
const setElement = (element: unknown) =>
  item.setElement(element as HTMLElement | null)
</script>

<template>
  <fieldset
    :ref="setElement"
    v-bind="{ ...attributes, 'data-slot': 'questionnaire-item', ...rest }"
    :sx="[questionnaire.item, sx]"
  >
    <slot />
  </fieldset>
</template>
