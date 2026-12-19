import { For, Show, createMemo } from "solid-js"
import { css } from "@kirana-style/core"

import {
  containerSize,
  fontSize,
  lineHeight,
  space,
} from "../../../core/scales"
import { createChat, getMessageText } from "../../../lib/ai"
import { Chat } from "../../../lib/solid2/chat"
import { page } from "../../../styles/page.styles"
import { Reply } from "../components/json-render-demo/reply"
import { PLANS, SIGNUP, patches } from "../components/json-render-demo/screens"
import type { ChatMessage } from "../components/json-render-demo/screens"
import { Bubble, BubbleContent } from "../ui/bubble"
import { Button } from "../ui/button"
import { Message, MessageContent } from "../ui/message"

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

export default function JsonRenderDemo() {
  const conversation = new Chat<ChatMessage>({
    messages: initialMessages,
    transport,
  })
  const nextMessage = createMemo(() => chat.next(conversation.messages))
  const busy = createMemo(
    () =>
      conversation.status === "submitted" || conversation.status === "streaming"
  )

  function advance() {
    const next = nextMessage()
    if (next) void conversation.sendMessage(next)
    else conversation.messages = initialMessages
  }

  return (
    <div sx={page.example}>
      <div sx={styles.div}>
        <For each={conversation.messages}>
          {(message) => (
            // In the markup, where Solid follows what it reads.
            <>
              {message.role === "user" ? (
                <Message align="end">
                  <MessageContent>
                    <Bubble align="end" variant="muted">
                      <BubbleContent>{getMessageText(message)}</BubbleContent>
                    </Bubble>
                  </MessageContent>
                </Message>
              ) : (
                <Reply
                  message={message}
                  // By id: while a reply streams, the store's last message and the row's are
                  // not always the same object.
                  streaming={
                    busy() && message.id === conversation.messages.at(-1)?.id
                  }
                />
              )}
            </>
          )}
        </For>
        <Show when={!busy()}>
          <Button
            variant="outline"
            size="sm"
            sx={styles.button}
            onClick={advance}
          >
            {nextMessage() ? "Send message" : "Reset"}
          </Button>
        </Show>
      </div>
    </div>
  )
}
