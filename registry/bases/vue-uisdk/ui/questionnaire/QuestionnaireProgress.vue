<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import {
  QuestionnairePart,
  useQuestionnaire,
} from "../../../../lib/vue/questionnaire"
import { questionnaire } from "../../../../styles/questionnaire.styles"

defineOptions({ inheritAttrs: false })

const { asChild = false } = defineProps<{
  /** The slot's element in place of the bar's, as React's `render`. */
  asChild?: boolean | undefined
}>()
const { sx, attrs } = useSx()

const { questionnaire: logic, read } = useQuestionnaire("QuestionnaireProgress")
const progress = read(() => logic.progress())
const state = read(() => logic.state())
</script>

<template>
  <!-- The slot is given the progress: `v-slot="{ current, total }"`. -->
  <QuestionnairePart
    as="div"
    :as-child="asChild"
    v-bind="{
      ...progress.attributes,
      'data-slot': 'questionnaire-progress',
      ...attrs,
    }"
    :sx="[questionnaire.progress, sx]"
  >
    <slot v-bind="state">{{ progress.label }}</slot>
  </QuestionnairePart>
</template>
