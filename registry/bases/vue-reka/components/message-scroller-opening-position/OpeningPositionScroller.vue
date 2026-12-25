<script setup lang="ts">
import { css, select } from "@kirana-style/core"
import { onBeforeUnmount, watch } from "vue"

import { cardCtx } from "../../../../core/context"
import { space } from "../../../../core/scales"
import { Bubble, BubbleContent } from "../../ui/bubble"
import { Message, MessageContent } from "../../ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerViewport,
  useMessageScroller,
} from "../../ui/message-scroller"

const styles = {
  pCardSpacing: css({
    paddingInline: { "*": null, base: cardCtx.spacing },
    paddingBlock: { "*": null, base: cardCtx.spacing },
  }),
  spaceY2: css({
    [select.child(":not(:last-child)")]: { marginBottom: space[2] },
  }),
  whitespacePreWrap: css({ whiteSpace: "pre-wrap" }),
}

const messages = [
  {
    id: "open-1",
    role: "user",
    text: "This is the first message the user sent in the conversation.",
  },
  {
    id: "open-2",
    role: "assistant",
    text: "Workspace creation rose 8%, but first invite completion only rose 2%.",
  },
  {
    id: "open-3",
    role: "user",
    text: "This is the last message the user sent in the conversation.",
  },
  {
    id: "open-4",
    role: "assistant",
    text: "Start with the invite step. Teams are creating workspaces but waiting to add collaborators.\n\nRecommended follow-up:\n\n1. Compare invite drop-off by account size.\n2. Check whether users who skip invites still return within 24 hours.\n3. Review the empty-state copy on the first project screen.\n4. Segment activation by template, since template users may not need invites right away.\n\nIf that pattern holds, the next experiment should make collaboration useful earlier instead of prompting for invites harder.",
  },
] satisfies Array<{
  id: string
  role: "user" | "assistant"
  text: string
}>

/** A saved transcript, moved to `position` through the scroller's hook each time it is chosen. */
const { position, positionKey } = defineProps<{
  position: "start" | "end" | "last-anchor"
  positionKey: number
}>()

const { scrollToEnd, scrollToMessage, scrollToStart } = useMessageScroller()

let frame = 0
watch(
  () => [position, positionKey] as const,
  ([value]) => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      if (value === "start") {
        scrollToStart({ behavior: "auto" })
        return
      }
      if (value === "end") {
        scrollToEnd({ behavior: "auto" })
        return
      }
      scrollToMessage("open-3", {
        align: "start",
        behavior: "auto",
        scrollMargin: 64,
      })
    })
  },
  { immediate: true }
)
onBeforeUnmount(() => cancelAnimationFrame(frame))

function paragraphsOf(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}
</script>

<template>
  <MessageScroller>
    <MessageScrollerViewport>
      <MessageScrollerContent :sx="styles.pCardSpacing">
        <MessageScrollerItem
          v-for="message in messages"
          :key="message.id"
          :message-id="message.id"
          :scroll-anchor="message.role === 'user'"
        >
          <Message :align="message.role === 'user' ? 'end' : 'start'">
            <MessageContent>
              <Bubble :variant="message.role === 'user' ? 'muted' : 'ghost'">
                <BubbleContent :sx="styles.spaceY2">
                  <p
                    v-for="(paragraph, index) in paragraphsOf(message.text)"
                    :key="index"
                    :sx="styles.whitespacePreWrap"
                  >
                    {{ paragraph }}
                  </p>
                </BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>
        </MessageScrollerItem>
      </MessageScrollerContent>
    </MessageScrollerViewport>
    <MessageScrollerButton />
  </MessageScroller>
</template>
