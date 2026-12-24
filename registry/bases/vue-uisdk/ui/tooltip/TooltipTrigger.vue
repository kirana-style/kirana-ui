<script setup lang="ts">
import { TooltipTrigger } from "@ui-sdk/vue/tooltip"

import { UisdkPart } from "../../../../lib/vue/uisdk-slot"

defineOptions({ inheritAttrs: false })

const { asChild = false } = defineProps<{ asChild?: boolean | undefined }>()
</script>

<template>
  <UisdkPart
    :part="TooltipTrigger"
    slot-name="tooltip-trigger"
    tag="button"
    :as-child="asChild"
    type="button"
    v-bind="$attrs"
  >
    <slot />
  </UisdkPart>
</template>
