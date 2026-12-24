<script setup lang="ts">
import { Element } from "../../../../lib/vue/uisdk-slot"
import { useSx } from "@kirana-style/core/vue"

import { item } from "../../../../styles/item.styles"

defineOptions({ inheritAttrs: false })

type ItemVariants = NonNullable<Parameters<typeof item.root>[0]>

const {
  variant = "default",
  size = "default",
  asChild = false,
} = defineProps<{
  variant?: ItemVariants["variant"] | undefined
  size?: ItemVariants["size"] | undefined
  asChild?: boolean | undefined
}>()
const { sx, attrs } = useSx()
</script>

<template>
  <Element
    as="div"
    data-slot="item"
    :data-variant="variant"
    :data-size="size"
    v-bind="attrs"
    :sx="[item.scope, item.root({ variant, size }), sx]"
    :as-child="asChild"
  >
    <slot />
  </Element>
</template>
