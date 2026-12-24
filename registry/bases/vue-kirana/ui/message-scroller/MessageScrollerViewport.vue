<script setup lang="ts">
import { MessageScroller } from "@kirana-ui/vue/message-scroller"
import { watchEffect } from "vue"
import { useSx } from "@kirana-style/core/vue"

import { messageScroller } from "../../../../styles/message-scroller.styles"
import { useMessageScrollerContext } from "./context"

defineOptions({ inheritAttrs: false })

/** What scrolls. `preserveScrollOnPrepend` is the root's `keepPlace`. */
const { preserveScrollOnPrepend = true } = defineProps<{
  preserveScrollOnPrepend?: boolean | undefined
}>()
const { sx, attrs } = useSx()
const { keepPlace } = useMessageScrollerContext("MessageScrollerViewport")
watchEffect(() => {
  keepPlace.value = preserveScrollOnPrepend
})
</script>

<template>
  <MessageScroller.Viewport
    data-slot="message-scroller-viewport"
    v-bind="attrs"
    :sx="[messageScroller.viewport, sx]"
  >
    <slot />
  </MessageScroller.Viewport>
</template>
