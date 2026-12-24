<script setup lang="ts">
import { Primitive } from "@kirana-ui/vue/primitive"
import { useSx } from "@kirana-style/core/vue"

import { attachment } from "../../../../styles/attachment.styles"

defineOptions({ inheritAttrs: false })

const { asChild = false, type } = defineProps<{
  asChild?: boolean | undefined
  type?: "button" | "submit" | "reset" | undefined
}>()
const { sx, attrs } = useSx()
</script>

<template>
  <Primitive
    as="button"
    data-slot="attachment-trigger"
    :type="asChild ? type : (type ?? 'button')"
    v-bind="attrs"
    :sx="[attachment.trigger, sx]"
    :as-child="asChild"
  >
    <slot />
  </Primitive>
</template>
