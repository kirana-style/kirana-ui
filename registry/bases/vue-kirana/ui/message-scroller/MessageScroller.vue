<script setup lang="ts">
import { MessageScroller } from "@kirana-ui/vue/message-scroller"
import { elementOf } from "@kirana-ui/vue/runtime"
import { inject, onBeforeUnmount, onMounted, provide, shallowRef } from "vue"
import type { ComponentPublicInstance } from "vue"
import { useSx } from "@kirana-style/core/vue"

import { messageScroller } from "../../../../styles/message-scroller.styles"
import { createMessageScrollerContext, MESSAGE_SCROLLER } from "./context"

defineOptions({ inheritAttrs: false })

/** The frame: inside a provider, or with its own when it has none. */
const { sx, attrs } = useSx()
const inherited = inject(MESSAGE_SCROLLER, null)
const context = inherited ?? createMessageScrollerContext(() => ({}))
if (!inherited) provide(MESSAGE_SCROLLER, context)
const { options, initial, keepPlace, actions, scrollable, syncVisibility } =
  context

const root = shallowRef<ComponentPublicInstance | null>(null)
let observer: MutationObserver | undefined

// The root's `data-at-top` and `data-at-bottom` are what the scrollable hook reads.
onMounted(() => {
  const element = elementOf(root.value)
  if (!(element instanceof HTMLElement)) return
  const read = () => {
    const start = !element.hasAttribute("data-at-top")
    const end = !element.hasAttribute("data-at-bottom")
    if (scrollable.value.start !== start || scrollable.value.end !== end)
      scrollable.value = { start, end }
  }
  read()
  observer = new MutationObserver(read)
  observer.observe(element, {
    attributes: true,
    attributeFilter: ["data-at-top", "data-at-bottom"],
  })
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <MessageScroller.Root
    ref="root"
    data-slot="message-scroller"
    :initial="initial"
    :threshold="options.scrollEdgeThreshold"
    :follow="options.autoScroll"
    :peek="options.scrollPreviousItemPeek"
    :scroll-margin="options.scrollMargin"
    :keep-place="keepPlace"
    :actions-ref="actions"
    v-bind="attrs"
    :sx="[messageScroller.root, sx]"
    @at-top-change="syncVisibility"
    @at-bottom-change="syncVisibility"
  >
    <slot />
  </MessageScroller.Root>
</template>
