<script setup lang="ts">
/**
 * A reply: its prose, and the screen its patch lines build where the first one is. A line still
 * being written is not prose: it is left out until it parses.
 */
import { applySpecPatch, splitSpecText } from "@json-render/core"
import type { Spec } from "@json-render/core"
import type { UIMessage } from "@tanstack/ai-vue"
import { computed } from "vue"
import { getMessageText } from "../../../../lib/tanstack-ai"
import { JsonRender } from "../../ui/json-render"
import { Message, MessageContent } from "../../ui/message"
import { css } from "@kirana-style/core"
import { space } from "../../../../core/scales"

const styles = {
  messageContent: css({
    width: { "*": null, base: "100%" },
    gap: { "*": null, base: space[4] },
  }),
}

const { message, streaming } = defineProps<{
  message: UIMessage
  streaming: boolean
}>()
const text = computed(() => getMessageText(message))
const parsed = computed(() => {
  const split = splitSpecText(text.value).segments
  const built: Spec = { root: "", elements: {} }
  for (const segment of split) {
    if (segment.type === "patch") applySpecPatch(built, segment.patch)
  }
  return { segments: split, spec: built }
})
const first = computed(() =>
  parsed.value.segments.findIndex((segment) => segment.type === "patch")
)
</script>

<template>
  <Message>
    <MessageContent :sx="styles.messageContent">
      <template v-for="(segment, index) in parsed.segments" :key="index">
        <p
          v-if="
            segment.type === 'text' &&
            segment.text.trim() &&
            !segment.text.trim().startsWith('{')
          "
        >
          {{ segment.text.trim() }}
        </p>
        <JsonRender
          v-else-if="index === first"
          :spec="parsed.spec"
          :loading="streaming"
        />
      </template>
    </MessageContent>
  </Message>
</template>
