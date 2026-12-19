import { For, Show, createMemo } from "solid-js"
import { css } from "@kirana-style/core"

import {
  containerSize,
  fontSize,
  lineHeight,
  space,
} from "../../../core/scales"
import { useChat } from "../../../lib/solid2/tanstack-chat"
import { createChat, getMessageText } from "../../../lib/tanstack-ai"
import { page } from "../../../styles/page.styles"
import { Reply } from "../components/json-render-demo-tanstack-ai/reply"
import {
  PLANS,
  SIGNUP,
  lines,
} from "../components/json-render-demo-tanstack-ai/screens"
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

const chat = createChat()
  .user("Sign me up for the beta.")
  .assistant(({ writer }) => {
    writer.text("Here is the form. Join once it is filled in.\n\n")
    for (const line of lines(SIGNUP)) {
      writer.sleep(160).text(`${line}\n`, { mode: "instant" })
    }
  })
  .user("What does each plan include?")
  .assistant(({ writer }) => {
    writer.text("Two plans. Switch between them:\n\n")
    for (const line of lines(PLANS)) {
      writer.sleep(160).text(`${line}\n`, { mode: "instant" })
    }
  })

// The first exchange is already there: the page opens on a screen, and the next reply streams.
const initialMessages = chat.get(2)
const connection = chat.transport({ delayMs: 20 })

export default function JsonRenderDemoTanstackAi() {
  const { messages, append, setMessages, status } = useChat({
    threadId: "json-render-demo",
    initialMessages,
    connection,
  })
  const nextMessage = createMemo(() => chat.next(messages()))
  const busy = createMemo(
    () => status() === "submitted" || status() === "streaming"
  )

  function advance() {
    const next = nextMessage()
    if (next) void append(next)
    else setMessages(initialMessages)
  }

  return (
    <div sx={page.example}>
      <div sx={styles.div}>
        {/* By place: each update of the chat is a new list of new messages. */}
        <For each={messages()} keyed={false}>
          {(message, index) => (
            // In the markup, where Solid follows what it reads.
            <>
              {message().role === "user" ? (
                <Message align="end">
                  <MessageContent>
                    <Bubble align="end" variant="muted">
                      <BubbleContent>{getMessageText(message())}</BubbleContent>
                    </Bubble>
                  </MessageContent>
                </Message>
              ) : (
                <Reply
                  message={message()}
                  streaming={busy() && index === messages().length - 1}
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
