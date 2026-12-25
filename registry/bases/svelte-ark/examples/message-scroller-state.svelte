<script lang="ts">
  import { css } from "@kirana-style/core"

  import StatusBar from "../components/message-scroller-state/StatusBar.svelte"
  import { Bubble, BubbleContent } from "../ui/bubble"
  import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from "../ui/card"
  import { Message, MessageContent } from "../ui/message"
  import {
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerItem,
    MessageScrollerProvider,
    MessageScrollerViewport,
  } from "../ui/message-scroller"
  import { containerSize, space, spacing } from "../../../core/scales"
  import { theme } from "../../../core/tokens"
  import { cardCtx } from "../../../core/context"
  import { page } from "../../../styles/page.styles"

  const styles = {
    mxAutoH112WFullMaxWMdGap: css({
      marginInline: "auto",
      height: { "*": null, base: spacing(112) },
      width: { "*": null, base: "100%" },
      maxWidth: containerSize.md,
      gap: { "*": null, base: space[0] },
    }),
    borderB: css({ borderBottomWidth: "1px", borderBottomColor: theme.border }),
    minH0Flex1P0: css({
      minHeight: "0",
      flex: "1 1 0%",
      paddingInline: { "*": null, base: "0" },
      paddingBlock: { "*": null, base: "0" },
      // Upstream's `[.border-b]:pb-(--card-spacing)`.
      paddingBottom: cardCtx.spacing,
    }),
    gap4P4Pt12: css({
      gap: { "*": null, base: space[4] },
      padding: space[4],
      paddingTop: { "*": null, base: space[12] },
    }),
  }

  const messages = Array.from({ length: 12 }, (_, index) => ({
    id: `state-${index + 1}`,
    role: index % 2 === 0 ? "user" : "assistant",
    text:
      index % 2 === 0
        ? `Check section ${index + 1} of the transcript.`
        : `Section ${index + 1} is ready. Scroll state updates without rerendering the rows.`,
  })) satisfies Array<{
    id: string
    role: "user" | "assistant"
    text: string
  }>
</script>

<div sx={page.example}>
  <Card sx={styles.mxAutoH112WFullMaxWMdGap}>
    <CardHeader sx={styles.borderB}>
      <CardTitle>Scroll State</CardTitle>
      <CardDescription>
        Read scroll state in JavaScript with the state hook.
      </CardDescription>
    </CardHeader>
    <CardContent sx={styles.minH0Flex1P0}>
      <MessageScrollerProvider defaultScrollPosition="start">
        <MessageScroller>
          <StatusBar />
          <MessageScrollerViewport>
            <MessageScrollerContent sx={styles.gap4P4Pt12}>
              {#each messages as message (message.id)}
                <MessageScrollerItem
                  messageId={message.id}
                  scrollAnchor={message.role === "user"}
                >
                  <Message align={message.role === "user" ? "end" : "start"}>
                    <MessageContent>
                      <Bubble
                        variant={message.role === "user" ? "default" : "muted"}
                      >
                        <BubbleContent>{message.text}</BubbleContent>
                      </Bubble>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              {/each}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
    </CardContent>
  </Card>
</div>
