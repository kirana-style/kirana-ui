<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"
import { computed } from "vue"

import { Button } from "../button"
import type { button } from "../../../../styles/button.styles"

defineOptions({ inheritAttrs: false })

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

const { isActive = false, size = "icon" } = defineProps<{
  isActive?: boolean | undefined
  size?: ButtonVariants["size"] | undefined
}>()
const { sx, attrs } = useSx()
// A page's link is an `<a>` given an `href`, and without one a button, which goes nowhere and
// still takes focus, drawn the same.
const tag = computed(() => (attrs.value.href === undefined ? "button" : "a"))
</script>

<template>
  <Button
    :variant="isActive ? 'outline' : 'ghost'"
    :size="size"
    :sx="sx"
    as-child
  >
    <component
      :is="tag"
      :type="tag === 'button' ? 'button' : undefined"
      :aria-current="isActive ? 'page' : undefined"
      data-slot="pagination-link"
      :data-active="isActive || undefined"
      v-bind="attrs"
    >
      <slot />
    </component>
  </Button>
</template>
