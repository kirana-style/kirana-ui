<script lang="ts">
  import { createChat } from "@tanstack/ai-svelte"
  import { streamingMarkdownExtension } from "@tanstack/markdown/extensions/streaming"

  import {
    createChat as createScriptedChat,
    getMessageText,
  } from "../../../lib/tanstack-ai"
  import Markdown from "../../../lib/svelte/Markdown.svelte"
  import FenceOpen from "../components/code-block-markdown-tanstack-ai/FenceOpen.svelte"
  import MarkdownCode from "../components/code-block-markdown-tanstack-ai/MarkdownCode.svelte"
  import MarkdownPre from "../components/code-block-markdown-tanstack-ai/MarkdownPre.svelte"
  import { Bubble, BubbleContent } from "../ui/bubble"
  import { Button } from "../ui/button"
  import { Message, MessageContent } from "../ui/message"
  import { css, select } from "@kirana-style/core"
  import {
    containerSize,
    fontSize,
    lineHeight,
    space,
  } from "../../../core/scales"
  import { page } from "../../../styles/page.styles"

  const styles = {
    div: css({
      display: "flex",
      minHeight: "28rem",
      width: "100%",
      maxWidth: containerSize.md,
      flexDirection: "column",
      gap: space[4],
      paddingBlock: space[6],
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
    }),
    // Streamdown's `space-y-4 whitespace-normal`, around the reply's blocks.
    markdown: css({
      whiteSpace: "normal",
      [select.child(":not(:last-child)")]: { marginBottom: space[4] },
    }),
    button: css({
      marginTop: { "*": null, base: "auto" },
      alignSelf: { "*": null, base: "flex-start" },
    }),
  }

  const response = `Wrap the value in a \`useDebounce\` hook. It returns the latest value once it stops changing for \`delay\` milliseconds.

\`\`\`tsx
export function useDebounce<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = React.useState(value)

  React.useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timeout)
  }, [value, delay])

  return debounced
}
\`\`\`

Pass the debounced value to your fetch instead of the raw input.`

  const chat = createScriptedChat()
    .user("How do I debounce a search input in React?")
    .assistant(({ writer }) => {
      writer.text(response)
    })

  const transcript = chat.get()

  const [question] = chat.get(1)

  const connection = chat.transport({ delayMs: 30 })

  const extensions = [streamingMarkdownExtension()]

  const fenceOpen = (text: string) =>
    (text.match(/^ {0,3}(?:`{3,}|~{3,})/gm)?.length ?? 0) % 2 === 1

  const components = {
    code: MarkdownCode,
    pre: MarkdownPre,
  }

  const conversation = createChat({
    initialMessages: transcript,
    connection,
    threadId: "code-block-markdown",
  })
  const busy = $derived.by(
    () =>
      conversation.status === "submitted" || conversation.status === "streaming"
  )

  function replay() {
    conversation.setMessages([])
    void conversation.append(question)
  }
</script>

<div sx={page.example}>
  <div sx={styles.div}>
    {#each conversation.messages as message (message.id)}
      {#if message.role === "user"}
        <Message align="end">
          <MessageContent>
            <Bubble align="end" variant="muted">
              <BubbleContent>
                {getMessageText(message)}
              </BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
      {:else}
        <Message>
          <MessageContent>
            <FenceOpen
              value={
                busy &&
                message === conversation.messages.at(-1) &&
                fenceOpen(getMessageText(message))
              }
            >
              <div sx={styles.markdown}>
                <Markdown
                  source={getMessageText(message)}
                  {components}
                  {extensions}
                />
              </div>
            </FenceOpen>
          </MessageContent>
        </Message>
      {/if}
    {/each}
    {#if !busy}
      <Button variant="outline" size="sm" sx={styles.button} onclick={replay}>
        Replay
      </Button>
    {/if}
  </div>
</div>
