<script setup lang="ts">
import { Separator as SeparatorPrimitive } from "@kirana-ui/vue/separator"
import { useSx } from "@kirana-style/core/vue"

import { separator } from "../../../../styles/separator.styles"

defineOptions({ inheritAttrs: false })

const { orientation = "horizontal" } = defineProps<{
  orientation?: "horizontal" | "vertical" | undefined
}>()
const { sx, attrs } = useSx()
</script>

<template>
  <SeparatorPrimitive
    data-slot="separator"
    :orientation="orientation"
    v-bind="attrs"
    :sx="[separator, sx]"
  />
</template>
