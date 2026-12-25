<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"
import { computed, watch } from "vue"

import { questionnaireId } from "../../../../lib/questionnaire"
import { useQuestionnaireItem } from "../../../../lib/vue/questionnaire"
import { questionnaire } from "../../../../styles/questionnaire.styles"

defineOptions({ inheritAttrs: false })

const { id } = defineProps<{ id?: string | undefined }>()
const { sx, attrs } = useSx()

const { item, read } = useQuestionnaireItem("QuestionnaireError")
const ownId = questionnaireId()
const errorId = computed(() => id ?? ownId)
// It describes the item while the item is invalid.
watch(errorId, (next, _, onCleanup) => onCleanup(item.addError(next)), {
  immediate: true,
})
const error = read(() => item.error(errorId.value))
</script>

<template>
  <p
    v-bind="{
      ...error.attributes,
      'data-slot': 'questionnaire-error',
      ...attrs,
    }"
    :sx="[questionnaire.error, sx]"
  >
    <slot>{{ error.message }}</slot>
  </p>
</template>
