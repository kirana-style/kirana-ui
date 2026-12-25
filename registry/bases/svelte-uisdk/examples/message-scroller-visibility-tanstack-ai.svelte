<script lang="ts">
  import {
    createChat as createScriptedChat,
    getMessageText,
  } from "../../../lib/tanstack-ai"
  import TranscriptOutline from "../components/message-scroller-visibility-tanstack-ai/TranscriptOutline.svelte"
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
  import { css, select } from "@kirana-style/core"
  import { theme } from "../../../core/tokens"
  import {
    containerSize,
    fontSize,
    lineHeight,
    space,
  } from "../../../core/scales"
  import { cardCtx } from "../../../core/context"
  import { page } from "../../../styles/page.styles"

  const styles = {
    div: css({
      position: "relative",
      display: "flex",
      flexDirection: "column",
      gap: space[4],
    }),
    div2: css({
      position: "relative",
      marginInline: "auto",
      width: "100%",
      maxWidth: containerSize.sm,
    }),
    card: css({
      height: { "*": null, base: "35rem" },
      width: { "*": null, base: "100%" },
      gap: { "*": null, base: space["0"] },
    }),
    cardHeader: css({
      gap: { "*": null, base: space[1] },
      borderBottomWidth: { "*": null, base: "1px" },
      // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
      borderBottomColor: theme.border,
      borderStyle: { "*": null, base: "solid" },
      // Upstream's `[.border-b]:pb-(--card-spacing)`.
      paddingBottom: cardCtx.spacing,
    }),
    cardContent: css({
      flex: "1 1 0%",
      overflow: { "*": null, base: "hidden" },
      padding: { "*": null, base: space["0"] },
    }),
    messageScrollerContent: css({
      padding: { "*": null, base: cardCtx.spacing },
    }),
    bubbleContent: css({
      [select.child(":not(:last-child)")]: {
        marginBlockStart: "0px",
        marginBottom: space[2],
      },
    }),
    p: css({
      whiteSpace: "pre-wrap",
    }),
    div3: css({
      position: "absolute",
      top: "50%",
      right: `calc(${space[12]} * -1)`,

      translate: "0 -50%",
    }),
    div4: css({
      marginInline: "auto",
      maxWidth: containerSize.sm,
      paddingInline: space["0.5"],
      textAlign: "center",
      fontSize: fontSize.xs,
      lineHeight: lineHeight.xs,
      color: theme.mutedForeground,
    }),
  }

  const chat = createScriptedChat()
    .user("Review the incident handoff and tell me what to read first.", {
      id: "vis-brief",
    })
    .assistant(
      "Start with the summary and the impact section. The regression affected the upload queue, but the recovery path completed for every queued job."
    )
    .user("What was the customer impact?", {
      id: "vis-impact",
    })
    .assistant(
      "Impact was limited to delayed processing.\n\nNo records were dropped, and the reconciliation worker confirmed each retry batch. Support saw confusion from two customers, but there were no checkout or billing errors."
    )
    .user("What actions are open?", {
      id: "vis-actions",
    })
    .assistant(
      "Keep the retry window enabled until the next deploy, then add a queue-depth alert as the long-term fix.\n\nThe alert should fire on sustained queue growth, not a single short spike."
    )
    .user("Give me the follow-up checklist.", {
      id: "vis-checklist",
    })
    .assistant(
      "After that, compare the queue recovery graph with the deploy timeline so the handoff shows exactly when processing returned to baseline. That makes it easier for support and engineering to answer the same customer questions without re-reading the whole incident thread.\n\nI would also add a short owner note beside each follow-up item. The checklist is small, but ownership keeps the retry-window decision, alert tuning, and support macro from drifting into separate follow-up conversations.\n\nKeep the retry window enabled until the next deploy, then add a queue-depth alert as the long-term fix.\n\nThe alert should fire on sustained queue growth, not a single short spike."
    )

  const messages = chat.get()
  const userMessages = messages.filter((message) => message.role === "user")
  const outline = userMessages.map((message) => ({
    id: message.id,
    text: getMessageText(message),
  }))

  const paragraphsOf = (text: string) =>
    text
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean)
</script>

<div sx={page.example}>
  <MessageScrollerProvider scrollMargin={12}>
    <div sx={styles.div}>
      <div sx={styles.div2}>
        <Card sx={styles.card}>
          <CardHeader sx={styles.cardHeader}>
            <CardTitle>Transcript Outline</CardTitle>
            <CardDescription>Track the current anchored turn.</CardDescription>
          </CardHeader>
          <CardContent sx={styles.cardContent}>
            <MessageScroller>
              <MessageScrollerViewport>
                <MessageScrollerContent sx={styles.messageScrollerContent}>
                  {#each messages as message (message.id)}
                    <MessageScrollerItem
                      messageId={message.id}
                      scrollAnchor={message.role === "user"}
                    >
                      <Message
                        align={message.role === "user" ? "end" : "start"}
                      >
                        <MessageContent>
                          <Bubble
                            variant={
                              message.role === "user" ? "muted" : "ghost"
                            }
                          >
                            <BubbleContent sx={styles.bubbleContent}>
                              {#each
                                paragraphsOf(
                                  getMessageText(message)
                                ) as paragraph, index (index)
                              }
                                <p sx={styles.p}>{paragraph}</p>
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
          </CardContent>
        </Card>
        <div sx={styles.div3}>
          <TranscriptOutline messages={outline} />
        </div>
      </div>
      <div sx={styles.div4}>
        Open the outline to jump between anchored turns as you read.
      </div>
    </div>
  </MessageScrollerProvider>
</div>
