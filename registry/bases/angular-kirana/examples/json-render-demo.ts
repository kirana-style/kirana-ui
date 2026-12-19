import { Component, computed } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import {
  containerSize,
  fontSize,
  lineHeight,
  space,
} from "../../../core/scales"
import { Chat } from "../../../lib/angular/chat"
import { createChat, getMessageText } from "../../../lib/ai"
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

@Component({
  selector: "json-render-demo",
  imports: [
    Bubble,
    BubbleContent,
    Button,
    Message,
    MessageContent,
    Reply,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <div [sx]="styles.div">
        @for (message of chat.messages; track message.id) {
          @if (message.role === "user") {
            <div kuiMessage align="end">
              <div kuiMessageContent>
                <div kuiBubble align="end" variant="muted">
                  <div kuiBubbleContent>{{ getMessageText(message) }}</div>
                </div>
              </div>
            </div>
          } @else {
            <kui-json-render-reply
              [message]="message"
              [streaming]="busy() && message === chat.messages.at(-1)"
            />
          }
        }
        @if (!busy()) {
          <button
            kuiButton
            variant="outline"
            size="sm"
            [sx]="styles.button"
            (click)="advance()"
          >
            {{ nextMessage() ? "Send message" : "Reset" }}
          </button>
        }
      </div>
    </div>
  `,
})
export default class JsonRenderDemo {
  protected readonly chat = new Chat<ChatMessage>({
    messages: initialMessages,
    transport,
  })
  protected readonly nextMessage = computed(() => chat.next(this.chat.messages))
  protected readonly busy = computed(
    () => this.chat.status === "submitted" || this.chat.status === "streaming"
  )
  protected readonly styles = styles
  protected readonly page = page
  protected readonly getMessageText = getMessageText

  protected advance() {
    const next = this.nextMessage()
    if (next) void this.chat.sendMessage(next)
    else this.chat.messages = initialMessages
  }
}
