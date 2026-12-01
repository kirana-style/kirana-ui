<script setup lang="ts">
import { MessageScroller } from "@kirana-ui/vue/message-scroller"
import { useSx } from "@kirana-style/core/vue"

import { messageScroller } from "../../../../styles/message-scroller.styles"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
</script>

<template>
  <MessageScroller.Content
    data-slot="message-scroller-content"
    v-bind="attrs"
    :sx="[messageScroller.content, sx]"
  >
    <slot />
  </MessageScroller.Content>
</template>
