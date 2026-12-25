<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"
import { computed, watch } from "vue"

import { questionnaireId } from "../../../../lib/questionnaire"
import {
  QuestionnairePart,
  useQuestionnaireItem,
} from "../../../../lib/vue/questionnaire"
import { questionnaire } from "../../../../styles/questionnaire.styles"

defineOptions({ inheritAttrs: false })

const { id, asChild = false } = defineProps<{
  id?: string | undefined
  /** The slot's element in place of the paragraph, as React's `render`. */
  asChild?: boolean | undefined
}>()
const { sx, attrs } = useSx()

const { item } = useQuestionnaireItem("QuestionnaireDescription")
const ownId = questionnaireId()
const descriptionId = computed(() => id ?? ownId)
// It describes the item while it is drawn.
watch(
  descriptionId,
  (next, _, onCleanup) => onCleanup(item.addDescription(next)),
  { immediate: true }
)
</script>

<template>
  <QuestionnairePart
    as="p"
    :as-child="asChild"
    :id="descriptionId"
    data-slot="questionnaire-description"
    v-bind="attrs"
    :sx="[questionnaire.description, sx]"
  >
    <slot />
  </QuestionnairePart>
</template>
