<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { useLabels } from "../../../../lib/vue/labels-provider"
import { useQuestionnaire } from "../../../../lib/vue/questionnaire"
import { button } from "../../../../styles/button.styles"
import { questionnaire } from "../../../../styles/questionnaire.styles"

defineOptions({ inheritAttrs: false })

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

const props = withDefaults(
  defineProps<{
    size?: ButtonVariants["size"] | undefined
    variant?: ButtonVariants["variant"] | undefined
    disabled?: boolean | undefined
    /** Its tab stop while shown; hidden, it takes none. */
    tabindex?: number | undefined
    type?: "button" | "reset" | "submit" | undefined
  }>(),
  { size: "default", variant: "default", disabled: false, type: "submit" }
)
const { sx, attrs } = useSx()
const labels = useLabels("questionnaire")

const { questionnaire: logic, read } = useQuestionnaire("QuestionnaireSubmit")
const attributes = read(() =>
  logic.navigationAttributes("submit", {
    disabled: props.disabled,
    tabIndex: props.tabindex,
    type: props.type,
  })
)
</script>

<template>
  <button
    v-bind="{
      ...attributes,
      'data-slot': 'questionnaire-submit',
      'data-size': props.size,
      'data-variant': props.variant,
      ...attrs,
    }"
    :sx="[
      button({ size: props.size, variant: props.variant }),
      questionnaire.next,
      sx,
    ]"
  >
    <slot>{{ labels.submit }}</slot>
  </button>
</template>
