<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { useQuestionnaireItem } from "../../../../lib/vue/questionnaire"
import { questionnaire } from "../../../../styles/questionnaire.styles"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()

const { read, item } = useQuestionnaireItem("QuestionnaireChoices")
const attributes = read(() => item.choicesAttributes())
</script>

<template>
  <div
    v-bind="{ ...attributes, 'data-slot': 'questionnaire-choices', ...attrs }"
    :sx="[questionnaire.choices, sx]"
  >
    <slot />
  </div>
</template>
