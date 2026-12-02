# Chat

<!-- ::preview item="chat-demo" height="840" combinations="angular/kirana" runtimes="ai-sdk,tanstack-ai" -->

Chat is the thread of a conversation with the agent. Each turn is a [Message](/docs/ai-elements/message) inside [Message Scroller](/docs/components/message-scroller). The person's message is the scroll anchor, so a new question settles near the top and the reply streams in under it. The field is a [Prompt Input](/docs/ai-elements/prompt-input).

## Installation

Chat is built with the [Message Scroller](/docs/components/message-scroller), [Message](/docs/components/message), [Bubble](/docs/components/bubble), and [Input Group](/docs/components/input-group) components.

<!-- ::installation name="message-scroller message bubble input-group" combinations="angular/kirana" runtimes="ai-sdk,tanstack-ai" -->

## Usage

```ts showLineNumbers
@Component({
  selector: "app-chat",
  imports: [
    Bubble,
    BubbleContent,
    Message,
    MessageContent,
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerItem,
    MessageScrollerProvider,
    MessageScrollerViewport,
  ],
  template: `
    <ng-container kuiMessageScrollerProvider autoScroll>
      <div kuiMessageScroller>
        <div kuiMessageScrollerViewport>
          <div kuiMessageScrollerContent>
            <div kuiMessageScrollerItem [messageId]="id" scrollAnchor>
              <div kuiMessage align="end">
                <div kuiMessageContent>
                  <div kuiBubble align="end" variant="muted">
                    <div kuiBubbleContent>{{ text }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <button kuiMessageScrollerButton></button>
      </div>
    </ng-container>
  `,
})
export class ChatThread {}
```

`scrollAnchor` goes on the person's turn. `autoScroll` follows the reply while the person stays at the live edge.

See [Message Scroller](/docs/components/message-scroller).

The whole example, its reasoning, tool calls and reply drawn for each turn, and the rows it draws them with, which you copy beside it:

<!-- ::start:runtime ai-sdk -->

<!-- ::demo-source item="chat-demo" title="chat-demo.ts" combinations="angular/kirana" -->

<!-- ::demo-source item="chat-demo" parts="true" combinations="angular/kirana" -->

<!-- ::end:runtime -->

<!-- ::start:runtime tanstack-ai -->

<!-- ::demo-source item="chat-demo-tanstack-ai" title="chat-demo-tanstack-ai.ts" combinations="angular/kirana" -->

<!-- ::demo-source item="chat-demo-tanstack-ai" parts="true" combinations="angular/kirana" -->

<!-- ::end:runtime -->
