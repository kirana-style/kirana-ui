<script setup lang="ts">
import { Element } from "../../../../lib/vue/uisdk-slot"
import { useSx } from "@kirana-style/core/vue"

import { badge } from "../../../../styles/badge.styles"

defineOptions({ inheritAttrs: false })

type BadgeVariants = NonNullable<Parameters<typeof badge>[0]>

const { variant = "default", asChild = false } = defineProps<{
  variant?: BadgeVariants["variant"] | undefined
  asChild?: boolean | undefined
}>()
const { sx, attrs } = useSx()
</script>

<template>
  <Element
    as="span"
    data-slot="badge"
    :data-variant="variant"
    v-bind="attrs"
    :sx="[badge({ variant }), sx]"
    :as-child="asChild"
  >
    <slot />
  </Element>
</template>
