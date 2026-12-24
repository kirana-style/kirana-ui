<script setup lang="ts">
import { DialogClose } from "@ui-sdk/vue/dialog"

import { UisdkPart } from "../../../../lib/vue/uisdk-slot"

defineOptions({ inheritAttrs: false })

const { asChild = false } = defineProps<{ asChild?: boolean | undefined }>()
</script>

<template>
  <UisdkPart
    :part="DialogClose"
    slot-name="dialog-close"
    tag="button"
    :as-child="asChild"
    v-bind="$attrs"
  >
    <slot />
  </UisdkPart>
</template>
