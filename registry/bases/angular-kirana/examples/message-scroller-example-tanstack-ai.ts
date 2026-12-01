import { Component, computed } from "@angular/core"
import { injectChat } from "@tanstack/ai-angular"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { cardCtx } from "../../../core/context"
import { space } from "../../../core/scales"
import { IconPlaceholder } from "../../../icons/angular"
import { createChat, getMessageText } from "../../../lib/tanstack-ai"
import { example } from "../../../styles/example.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import { Example, ExampleWrapper } from "../components/example"
import { Bubble, BubbleContent } from "../ui/bubble"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "../ui/input-group"
import { Marker, MarkerContent, MarkerIcon } from "../ui/marker"
import { Message, MessageContent } from "../ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "../ui/message-scroller"
import { Spinner } from "../ui/spinner"

const styles = {
  example: css({
    alignSelf: "flex-start",
  }),
  card: css({
    height: { "*": null, base: "35rem" },
  }),
  cardContent: css({
    minHeight: { "*": null, base: space["0"] },
    flex: "1 1 0%",
    overflow: { "*": null, base: "hidden" },
    padding: { "*": null, base: space["0"] },
  }),
  content: css({
    padding: { "*": null, base: cardCtx.spacing },
  }),
  bubbleContent: css({
    whiteSpace: { "*": null, base: "pre-wrap" },
  }),
  form: css({
    width: "100%",
  }),
  textarea: css({
    height: { "*": null, base: space[10] },
    minHeight: { "*": null, base: space[10] },
    overflowY: { "*": null, base: "auto" },
  }),
  addon: css({
    padding: { "*": null, base: space[2] },
  }),
  send: css({
    marginLeft: { "*": null, base: "auto" },
    display: { '[data-hidden="true"]': "none" },
  }),
}

const chat = createChat()
  .user("Hello there!")
  .sleep(2000)
  .assistant("Hey, how's it going?")
  .user(
    `I'm prototyping an AI chat surface for our product docs.

Can you sketch a sensible component breakdown and call out anything I'd regret baking into v1?`
  )
  .sleep(2000)
  .assistant(
    `## Recommended layout

Treat the chat as three layers so scrolling and the composer never fight each other:

| Layer | Responsibility |
| --- | --- |
| **Shell** | Card or page frame, title, status indicator |
| **Transcript** | \`overflow-y-auto\` message list |
| **Composer** | Input group, send, stop |

### Message rendering

- **User messages**: right-aligned, muted background, \`max-w-[80%]\`.
- **Assistant messages**: full width within the column; use \`whitespace-pre-wrap\` for text.

### Suggested component split

\`\`\`tsx
<ChatCard>
  <ChatHeader status={status} />
  <ChatTranscript messages={messages} />
  <ChatComposer onSubmit={append} onStop={stop} />
</ChatCard>
\`\`\`

### v1 pitfalls to avoid

1. **Inlining transport logic in the UI** — keep scripted/demo transport beside your example, not inside shared components.
2. **Fixed transcript height without \`overflow-hidden\`** — parent must clip, child must scroll, or the composer jumps.
3. **Not giving the scroller a ref or auto-scroll flag** — long replies should stay pinned to the bottom unless the user scrolls up.

### Practical next step

Start with plain \`whitespace-pre-wrap\` text to validate spacing and scroll behavior. Once the transcript feels right, you can swap assistant text rendering to a richer renderer if you need it.

Want me to walk through auto-scroll vs. manual scroll-to-bottom next?`
  )
  .user(
    "What about message spacing when one reply is short and the next is really long?"
  )
  .sleep(2000)
  .assistant(
    `Good question. The scroll container should own vertical rhythm, not individual bubbles.

Use a consistent \`gap\` on the message list (something like \`gap-4\` or \`gap-6\`) so short and long messages sit on the same grid. For assistant replies that span many paragraphs, keep everything in one bubble rather than splitting on every line break — otherwise the transcript feels choppy when you're skimming.

When a long reply streams in, pin the viewport to the bottom with \`MessageScroller autoScroll\` until the user scrolls up. If they've scrolled away, show a scroll-to-bottom affordance instead of yanking them back mid-read.

That's usually enough for v1. Fancy diff animations or per-paragraph fade-ins can wait until you've validated that the base scroll + composer layout holds up on real devices.`
  )
  .user("Thanks, that helps.")
  .sleep(1000)
  .assistant(
    "Happy to help — send another message when you're ready to keep stepping through the demo."
  )

const initialMessages = chat.get(0)
const connection = chat.transport({
  delayMs: 10,
})

@Component({
  selector: "message-scroller-example-tanstack-ai",
  imports: [
    Bubble,
    BubbleContent,
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
    Example,
    ExampleWrapper,
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupTextarea,
    Marker,
    MarkerContent,
    MarkerIcon,
    Message,
    MessageContent,
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerItem,
    MessageScrollerProvider,
    MessageScrollerViewport,
    Spinner,
    IconPlaceholder,
    SxDirective,
  ],
  template: `
    <div kuiExampleWrapper>
      <div kuiExample title="Chat" [containerSx]="styles.example">
        <div kuiCard [sx]="[styles.card, example.row]">
          <div kuiCardHeader>
            <div kuiCardTitle>How can I help you today?</div>
            <div kuiCardDescription>Status: {{ chat.status() }}</div>
          </div>
          <div kuiCardContent [sx]="styles.cardContent">
            <ng-container kuiMessageScrollerProvider>
              <div kuiMessageScroller>
                <div kuiMessageScrollerViewport>
                  <div kuiMessageScrollerContent [sx]="styles.content">
                    @for (message of chat.messages(); track message.id) {
                      <div
                        kuiMessageScrollerItem
                        [messageId]="message.id"
                        [scrollAnchor]="message.role === 'user'"
                      >
                        <div
                          kuiMessage
                          [align]="message.role === 'user' ? 'end' : 'start'"
                        >
                          <div kuiMessageContent>
                            @for (part of message.parts; track $index) {
                              @if (part.type === "text") {
                                <div
                                  kuiBubble
                                  [variant]="
                                    message.role === 'user'
                                      ? 'default'
                                      : 'muted'
                                  "
                                >
                                  <div
                                    kuiBubbleContent
                                    [sx]="styles.bubbleContent"
                                  >
                                    {{ part.content }}
                                  </div>
                                </div>
                              }
                            }
                          </div>
                        </div>
                      </div>
                    }
                    @if (chat.status() === "submitted") {
                      <div kuiMessageScrollerItem [scrollAnchor]="false">
                        <div kuiMarker role="status">
                          <span kuiMarkerIcon>
                            <svg kuiSpinner></svg>
                          </span>
                          <span kuiMarkerContent>Thinking...</span>
                        </div>
                      </div>
                    }
                  </div>
                </div>
                <button kuiMessageScrollerButton></button>
              </div>
            </ng-container>
          </div>
          <div kuiCardFooter>
            <form id="chat-form" [sx]="styles.form" (submit)="send($event)">
              <div kuiInputGroup>
                <textarea
                  kuiInputGroupTextarea
                  placeholder="Ask me anything..."
                  [sx]="styles.textarea"
                  [value]="nextMessageText()"
                  readonly
                ></textarea>
                <div kuiInputGroupAddon align="block-end" [sx]="styles.addon">
                  <button
                    kuiInputGroupButton
                    variant="default"
                    size="icon-sm"
                    type="submit"
                    [disabled]="!nextMessage() || busy()"
                    [sx]="styles.send"
                    [attr.data-hidden]="busy()"
                  >
                    <svg
                      iconPlaceholder
                      lucide="ArrowUpIcon"
                      tabler="IconArrowUp"
                      hugeicons="ArrowUp02Icon"
                      phosphor="ArrowUpIcon"
                      remixicon="RiArrowUpLine"
                    ></svg>
                    <span [sx]="hidden">Send</span>
                  </button>
                  <button
                    kuiInputGroupButton
                    size="icon-sm"
                    type="button"
                    [attr.data-hidden]="!busy()"
                    [sx]="styles.send"
                    (click)="chat.stop()"
                  >
                    <svg
                      iconPlaceholder
                      lucide="StopCircleIcon"
                      tabler="IconPlayerStop"
                      hugeicons="StopCircleIcon"
                      phosphor="StopCircleIcon"
                      remixicon="RiStopCircleLine"
                    ></svg>
                    <span [sx]="hidden">Stop</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class MessageScrollerExampleTanstackAi {
  protected readonly chat = injectChat({
    initialMessages,
    connection,
    threadId: "message-scroller-example",
  })
  protected readonly nextMessage = computed(() =>
    chat.next(this.chat.messages())
  )
  protected readonly busy = computed(
    () =>
      this.chat.status() === "submitted" || this.chat.status() === "streaming"
  )
  protected readonly nextMessageText = computed(() => {
    const next = this.nextMessage()
    return this.busy() || !next ? "" : getMessageText(next)
  })
  protected readonly styles = styles
  protected readonly example = example
  protected readonly hidden = visuallyHidden

  protected send(event: Event) {
    event.preventDefault()
    const next = this.nextMessage()
    if (!next || this.busy()) return
    void this.chat.append(next)
  }
}
