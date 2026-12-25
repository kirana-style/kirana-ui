<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import {
  QuestionnairePart,
  useQuestionnaireItem,
} from "../../../../lib/vue/questionnaire"
import { questionnaire } from "../../../../styles/questionnaire.styles"

defineOptions({ inheritAttrs: false })

const { asChild = false } = defineProps<{
  /** The slot's element in place of the legend, as React's `render`. */
  asChild?: boolean | undefined
}>()
const { sx, attrs } = useSx()

useQuestionnaireItem("QuestionnaireTitle")
</script>

<template>
  <QuestionnairePart
    as="legend"
    :as-child="asChild"
    data-slot="questionnaire-title"
    v-bind="attrs"
    :sx="[questionnaire.title, sx]"
  >
    <slot />
  </QuestionnairePart>
</template>
