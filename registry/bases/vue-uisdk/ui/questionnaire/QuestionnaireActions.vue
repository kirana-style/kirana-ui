<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { questionnaire } from "../../../../styles/questionnaire.styles"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
</script>

<template>
  <div
    data-slot="questionnaire-actions"
    v-bind="attrs"
    :sx="[questionnaire.actions, sx]"
  >
    <slot />
  </div>
</template>
