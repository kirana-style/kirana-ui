<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { questionnaire } from "../../../../styles/questionnaire.styles"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
</script>

<template>
  <span
    data-slot="questionnaire-choice-description"
    v-bind="attrs"
    :sx="[questionnaire.choiceDescription, sx]"
  >
    <slot />
  </span>
</template>
