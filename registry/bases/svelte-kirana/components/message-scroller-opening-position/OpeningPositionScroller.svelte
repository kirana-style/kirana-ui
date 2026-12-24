<script lang="ts">
  /**
   * The transcript, moved to the chosen opening position through `useMessageScroller()` each
   * time the position is chosen.
   */
  import { css, select } from "@kirana-style/core"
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
  import { space } from "../../../../core/scales"
  import { cardCtx } from "../../../../core/context"

  let {
    messages,
    position,
    positionKey,
  }: {
    messages: { id: string; role: "user" | "assistant"; text: string }[]
    position: "start" | "end" | "last-anchor"
    positionKey: number
  } = $props()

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

  const { scrollToEnd, scrollToMessage, scrollToStart } = useMessageScroller()

  $effect(() => {
    const chosen = position
    void positionKey
    const frame = requestAnimationFrame(() => {
      if (chosen === "start") {
        scrollToStart({ behavior: "auto" })
        return
      }

      if (chosen === "end") {
        scrollToEnd({ behavior: "auto" })
        return
      }

      scrollToMessage("open-3", {
        align: "start",
        behavior: "auto",
        scrollMargin: 64,
      })
    })

    return () => {
      cancelAnimationFrame(frame)
    }
  })

  const paragraphsOf = (text: string) =>
    text
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean)
</script>

<MessageScroller>
  <MessageScrollerViewport>
    <MessageScrollerContent sx={styles.pCardSpacing}>
      {#each messages as message (message.id)}
        <MessageScrollerItem
          messageId={message.id}
          scrollAnchor={message.role === "user"}
        >
          <Message align={message.role === "user" ? "end" : "start"}>
            <MessageContent>
              <Bubble variant={message.role === "user" ? "muted" : "ghost"}>
                <BubbleContent sx={styles.spaceY2}>
                  {#each paragraphsOf(message.text) as paragraph, index (index)}
                    <p sx={styles.whitespacePreWrap}>{paragraph}</p>
                  {/each}
                </BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>
        </MessageScrollerItem>
      {/each}
    </MessageScrollerContent>
  </MessageScrollerViewport>
  <MessageScrollerButton />
</MessageScroller>
