<script setup lang="ts">
/** A reply: its text where it falls, and the screen its patches build where the first one is. */
import { useJsonRenderMessage } from "@json-render/vue"
import { computed } from "vue"
import { JsonRender } from "../../ui/json-render"
import { Message, MessageContent } from "../../ui/message"
import { css } from "@kirana-style/core"
import { space } from "../../../../core/scales"
import type { ChatMessage } from "./screens"

const styles = {
  messageContent: css({
    width: { "*": null, base: "100%" },
    gap: { "*": null, base: space[4] },
  }),
}

const { message, streaming } = defineProps<{
  message: ChatMessage
  streaming: boolean
}>()
const { spec } = useJsonRenderMessage(computed(() => message.parts))
const first = computed(() =>
  message.parts.findIndex((part) => part.type === "data-spec")
)
</script>

<template>
  <Message>
    <MessageContent :sx="styles.messageContent">
      <template v-for="(part, index) in message.parts" :key="index">
        <p v-if="part.type === 'text'">{{ part.text }}</p>
        <JsonRender
          v-else-if="index === first"
          :spec="spec"
          :loading="streaming"
        />
      </template>
    </MessageContent>
  </Message>
</template>
