<script setup lang="ts">
import { useChat } from "@ai-sdk/vue"
import { computed } from "vue"
import { createChat, getMessageText } from "../../../lib/ai"
import Reply from "../components/json-render-demo/Reply.vue"
import { PLANS, SIGNUP, patches } from "../components/json-render-demo/screens"
import type { ChatMessage } from "../components/json-render-demo/screens"
import { Bubble, BubbleContent } from "../ui/bubble"
import { Button } from "../ui/button"
import { Message, MessageContent } from "../ui/message"
import { css } from "@kirana-style/core"
import {
  containerSize,
  fontSize,
  lineHeight,
  space,
} from "../../../core/scales"
import { page } from "../../../styles/page.styles"

const styles = {
  // At the frame's top, where a chat's first message is, not in its middle.
  div: css({
    display: "flex",
    alignSelf: "flex-start",
    minHeight: space[72],
    width: "100%",
    maxWidth: containerSize.lg,
    flexDirection: "column",
    gap: space[4],
    paddingBlock: space[6],
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  }),
  button: css({
    marginTop: { "*": null, base: "auto" },
    alignSelf: { "*": null, base: "flex-start" },
  }),
}

const chat = createChat<ChatMessage>()
  .user("Sign me up for the beta.")
  .assistant(({ writer }) => {
    writer.text("Here is the form. Join once it is filled in.")
    for (const part of patches(SIGNUP)) {
      writer.sleep(160).data({ type: "data-spec", data: part })
    }
  })
  .user("What does each plan include?")
  .assistant(({ writer }) => {
    writer.text("Two plans. Switch between them:")
    for (const part of patches(PLANS)) {
      writer.sleep(160).data({ type: "data-spec", data: part })
    }
  })

// The first exchange is already there: the page opens on a screen, and the next reply streams.
const initialMessages = chat.get(2)

const transport = chat.transport({ delayMs: 20 })

const { messages, sendMessage, status } = useChat<ChatMessage>({
  messages: initialMessages,
  transport,
})
const nextMessage = computed(() => chat.next(messages.value))
const busy = computed(
  () => status.value === "submitted" || status.value === "streaming"
)

function advance() {
  if (nextMessage.value) void sendMessage(nextMessage.value)
  else messages.value = initialMessages
}
</script>

<template>
  <div :sx="page.example">
    <div :sx="styles.div">
      <template v-for="message in messages" :key="message.id">
        <Message v-if="message.role === 'user'" align="end">
          <MessageContent>
            <Bubble align="end" variant="muted">
              <BubbleContent>{{ getMessageText(message) }}</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
        <Reply
          v-else
          :message="message"
          :streaming="busy && message === messages.at(-1)"
        />
      </template>
      <Button
        v-if="!busy"
        variant="outline"
        size="sm"
        :sx="styles.button"
        @click="advance"
      >
        {{ nextMessage ? "Send message" : "Reset" }}
      </Button>
    </div>
  </div>
</template>
