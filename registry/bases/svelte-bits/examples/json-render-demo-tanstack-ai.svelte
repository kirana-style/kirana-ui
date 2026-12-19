<script lang="ts">
  import { createChat } from "@tanstack/ai-svelte"

  import {
    createChat as createScriptedChat,
    getMessageText,
  } from "../../../lib/tanstack-ai"
  import Reply from "../components/json-render-demo-tanstack-ai/Reply.svelte"
  import {
    PLANS,
    SIGNUP,
    lines,
  } from "../components/json-render-demo-tanstack-ai/screens"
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

  const chat = createScriptedChat()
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

  const conversation = createChat({
    initialMessages,
    connection,
    threadId: "json-render-demo",
  })
  const nextMessage = $derived.by(() => chat.next(conversation.messages))
  const busy = $derived(
    conversation.status === "submitted" || conversation.status === "streaming"
  )

  function advance() {
    if (nextMessage) void conversation.append(nextMessage)
    else conversation.setMessages(initialMessages)
  }
</script>

<div sx={page.example}>
  <div sx={styles.div}>
    {#each conversation.messages as message (message.id)}
      {#if message.role === "user"}
        <Message align="end">
          <MessageContent>
            <Bubble align="end" variant="muted">
              <BubbleContent>{getMessageText(message)}</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
      {:else}
        <Reply
          {message}
          streaming={busy && message === conversation.messages.at(-1)}
        />
      {/if}
    {/each}
    {#if !busy}
      <Button variant="outline" size="sm" sx={styles.button} onclick={advance}>
        {nextMessage ? "Send message" : "Reset"}
      </Button>
    {/if}
  </div>
</div>
