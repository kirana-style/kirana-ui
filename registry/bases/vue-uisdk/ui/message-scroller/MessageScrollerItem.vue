<script setup lang="ts">
import { MessageScroller } from "@kirana-ui/vue/message-scroller"
import { useSx } from "@kirana-style/core/vue"

import { messageScroller } from "../../../../styles/message-scroller.styles"

defineOptions({ inheritAttrs: false })

/**
 * A message: `messageId` is the primitive's `value` and `scrollAnchor` its `anchor`. It writes
 * upstream's `data-message-id` and `data-scroll-anchor` beside the primitive's own.
 */
const { messageId, scrollAnchor = false } = defineProps<{
  messageId?: string | undefined
  scrollAnchor?: boolean | undefined
}>()
const { sx, attrs } = useSx()
</script>

<template>
  <MessageScroller.Item
    data-slot="message-scroller-item"
    :data-message-id="messageId"
    :data-scroll-anchor="scrollAnchor ? 'true' : 'false'"
    :value="messageId"
    :anchor="scrollAnchor"
    v-bind="attrs"
    :sx="[messageScroller.item, sx]"
  >
    <slot />
  </MessageScroller.Item>
</template>
