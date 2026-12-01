# Chat

<!-- ::preview item="chat-demo" height="840" combinations="svelte/kirana" runtimes="ai-sdk,tanstack-ai" -->

Chat is the thread of a conversation with the agent. Each turn is a [Message](/docs/ai-elements/message) inside [Message Scroller](/docs/components/message-scroller). The person's message is the scroll anchor, so a new question settles near the top and the reply streams in under it. The field is a [Prompt Input](/docs/ai-elements/prompt-input).

## Installation

Chat is built with the [Message Scroller](/docs/components/message-scroller), [Message](/docs/components/message), [Bubble](/docs/components/bubble), and [Input Group](/docs/components/input-group) components.

<!-- ::installation name="message-scroller message bubble input-group" combinations="svelte/kirana" runtimes="ai-sdk,tanstack-ai" -->

## Usage

```svelte showLineNumbers
<MessageScrollerProvider autoScroll>
  <MessageScroller>
    <MessageScrollerViewport>
      <MessageScrollerContent>
        <MessageScrollerItem messageId={id} scrollAnchor>
          <Message align="end">
            <MessageContent>
              <Bubble align="end" variant="muted">
                <BubbleContent>{text}</BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>
        </MessageScrollerItem>
      </MessageScrollerContent>
    </MessageScrollerViewport>
    <MessageScrollerButton />
  </MessageScroller>
</MessageScrollerProvider>
```

`scrollAnchor` goes on the person's turn. `autoScroll` follows the reply while the person stays at the live edge.

See [Message Scroller](/docs/components/message-scroller).

The whole example, its reasoning, tool calls and reply drawn for each turn:

<!-- ::start:runtime ai-sdk -->

<!-- ::demo-source item="chat-demo" title="chat-demo.svelte" combinations="svelte/kirana" -->

<!-- ::end:runtime -->

<!-- ::start:runtime tanstack-ai -->

<!-- ::demo-source item="chat-demo-tanstack-ai" title="chat-demo-tanstack-ai.svelte" combinations="svelte/kirana" -->

<!-- ::end:runtime -->
