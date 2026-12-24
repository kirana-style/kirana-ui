<script setup lang="ts">
import { provide } from "vue"

import { createMessageScrollerContext, MESSAGE_SCROLLER } from "./context"
import type { MessageScrollerDefaultScrollPosition } from "./context"

/**
 * Holds a scroller's options and what its hooks read, for the `MessageScroller` inside it and the
 * components beside it. It draws no element.
 */
const props = withDefaults(
  defineProps<{
    autoScroll?: boolean | undefined
    defaultScrollPosition?: MessageScrollerDefaultScrollPosition | undefined
    scrollEdgeThreshold?: number | undefined
    scrollPreviousItemPeek?: number | undefined
    scrollMargin?: number | undefined
  }>(),
  {
    autoScroll: false,
    defaultScrollPosition: "end",
    scrollEdgeThreshold: 8,
    scrollPreviousItemPeek: 64,
    scrollMargin: 0,
  }
)

provide(
  MESSAGE_SCROLLER,
  createMessageScrollerContext(() => props)
)
</script>

<template>
  <slot />
</template>
