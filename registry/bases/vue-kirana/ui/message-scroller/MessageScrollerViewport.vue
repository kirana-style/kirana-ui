<script setup lang="ts">
import { MessageScroller } from "@kirana-ui/vue/message-scroller"
import { elementOf } from "@kirana-ui/vue/runtime"
import { onBeforeUnmount, onMounted, shallowRef, watchEffect } from "vue"
import type { ComponentPublicInstance } from "vue"
import { useSx } from "@kirana-style/core/vue"

import { messageScroller } from "../../../../styles/message-scroller.styles"
import { useMessageScrollerContext } from "./context"

defineOptions({ inheritAttrs: false })

/** What scrolls. `preserveScrollOnPrepend` is the root's `keepPlace`. */
const { preserveScrollOnPrepend = true } = defineProps<{
  preserveScrollOnPrepend?: boolean
}>()
const { sx, attrs } = useSx()
const { viewport, keepPlace, syncVisibility } = useMessageScrollerContext(
  "MessageScrollerViewport"
)
watchEffect(() => {
  keepPlace.value = preserveScrollOnPrepend
})

const part = shallowRef<ComponentPublicInstance | null>(null)
let observer: ResizeObserver | undefined

// A message that grows or is added moves what is in view without a scroll.
onMounted(() => {
  const element = elementOf(part.value)
  if (!(element instanceof HTMLElement)) return
  viewport.value = element
  if (typeof ResizeObserver === "undefined") return
  observer = new ResizeObserver(syncVisibility)
  observer.observe(element)
  const content = element.firstElementChild
  if (content) observer.observe(content)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  viewport.value = null
})
</script>

<template>
  <MessageScroller.Viewport
    ref="part"
    data-slot="message-scroller-viewport"
    v-bind="attrs"
    :sx="[messageScroller.viewport, sx]"
    @scroll="syncVisibility"
  >
    <slot />
  </MessageScroller.Viewport>
</template>
