<script lang="ts">
  import { createVirtualizer } from "@tanstack/svelte-virtual"
  import { css } from "@kirana-style/core"
  import { untrack } from "svelte"

  import { Bubble, BubbleContent } from "../ui/bubble"
  import { Button } from "../ui/button"
  import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
  } from "../ui/card"
  import { Message, MessageContent } from "../ui/message"
  import {
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerProvider,
    MessageScrollerViewport,
  } from "../ui/message-scroller"
  import { theme } from "../../../core/tokens"
  import {
    containerSize,
    fontSize,
    lineHeight,
    space,
  } from "../../../core/scales"
  import { cardCtx } from "../../../core/context"
  import { page } from "../../../styles/page.styles"

  type Turn = { id: string; role: "user" | "assistant"; text: string }

  const replies = [
    "Done. The build is green again.",
    "The cache was stale: clearing it brought the old numbers back.",
    "Three files changed, and the tests for each of them pass.",
    "That page loads in 180 ms now, down from 420 ms.",
  ]

  function turn(index: number): Turn {
    return index % 2 === 0
      ? {
          id: `turn-${index}`,
          role: "user",
          text: `Check step ${index / 2 + 1}.`,
        }
      : {
          id: `turn-${index}`,
          role: "assistant",
          text: replies[Math.floor(index / 2) % replies.length]!,
        }
  }

  const history: Turn[] = Array.from({ length: 10_000 }, (_, index) =>
    turn(index)
  )

  const styles = {
    div: css({
      marginInline: "auto",
      display: "flex",
      width: "100%",
      maxWidth: containerSize.sm,
      flexDirection: "column",
    }),
    card: css({
      height: { "*": null, base: "35rem" },
      width: { "*": null, base: "100%" },
      gap: { "*": null, base: space["0"] },
      overflow: { "*": null, base: "hidden" },
    }),
    cardHeader: css({
      gap: { "*": null, base: space[1] },
      borderBottomWidth: { "*": null, base: "1px" },
      borderBottomColor: theme.border,
      borderStyle: { "*": null, base: "solid" },
      paddingBottom: cardCtx.spacing,
    }),
    cardContent: css({
      flex: "1 1 0%",
      overflow: { "*": null, base: "hidden" },
      padding: { "*": null, base: space["0"] },
    }),
    // No padding below: the last message's own gap ends the transcript, so the virtualizer's end
    // is the viewport's.
    content: css({
      paddingInline: { "*": null, base: cardCtx.spacing },
      paddingTop: { "*": null, base: cardCtx.spacing },
      paddingBottom: { "*": null, base: space["0"] },
    }),
    // As tall as every message together: what the viewport scrolls through.
    sizer: css({ position: "relative", width: "100%" }),
    // The messages drawn, moved down to their place among all of them.
    window: css({
      position: "absolute",
      insetBlockStart: 0,
      insetInlineStart: 0,
      display: "flex",
      flexDirection: "column",
      width: "100%",
    }),
    // The gap between messages, inside each row so the virtualizer measures it.
    row: css({ paddingBottom: space[4] }),
    footer: css({
      justifyContent: { "*": null, base: "space-between" },
      gap: space[2],
      borderStyle: { "*": null, base: "solid" },
      borderTopWidth: { "*": null, base: "1px" },
      borderTopColor: theme.border,
      fontSize: { "*": null, base: fontSize.sm },
      lineHeight: lineHeight.sm,
      color: theme.mutedForeground,
      paddingTop: cardCtx.spacing,
    }),
  }

  // Replaced, not changed in place: the messages stay the objects they are.
  let turns = $state.raw(history)
  // The viewport, which scrolls.
  let viewport = $state<HTMLElement | null>(null)
  // The messages start below the content's padding, which each style sets.
  let padding = $state(0)
  $effect(() => {
    const content = viewport?.firstElementChild
    if (content) padding = parseFloat(getComputedStyle(content).paddingTop)
  })

  const virtualizer = createVirtualizer<HTMLElement, HTMLDivElement>({
    count: history.length,
    getScrollElement: () => viewport,
    estimateSize: () => 56,
    getItemKey: (index) => turns[index]?.id ?? index,
    overscan: 8,
    // A transcript is read from its end: the place holds as rows above are measured, and a
    // message added while the reader is at the end is followed.
    anchorTo: "end",
    followOnAppend: true,
  })
  // The virtualizer itself, read where its changes are not followed.
  const instance = () => untrack(() => $virtualizer)

  // The viewport once it is in the page, how many messages there are, and the padding once read:
  // before the messages are drawn, so a message added is drawn with its place.
  $effect.pre(() => {
    const element = viewport
    const options = {
      count: turns.length,
      scrollMargin: padding,
      getScrollElement: () => element,
    }
    instance().setOptions(options)
  })

  const drawn = $derived($virtualizer.getVirtualItems())

  const scrolls = (element: HTMLElement) => {
    viewport = element
  }
  const measure = (element: HTMLDivElement) =>
    instance().measureElement(element)
</script>

<div sx={page.example}>
  <div sx={styles.div}>
    <Card sx={styles.card}>
      <CardHeader sx={styles.cardHeader}>
        <CardTitle>Long transcript</CardTitle>
        <CardDescription>
          {turns.length.toLocaleString("en-US")} messages, only the ones in view
          drawn.
        </CardDescription>
      </CardHeader>
      <!--
        The scroller follows the end too: TanStack Virtual keeps the reader at the end as rows are
        measured, but not when the viewport itself changes height (the header taking another
        line once the page's font arrives, a window made smaller), and it follows a message added
        only within a pixel of the end.
      -->
      <MessageScrollerProvider autoScroll>
        <CardContent sx={styles.cardContent}>
          <MessageScroller>
            <MessageScrollerViewport {@attach scrolls}>
              <MessageScrollerContent sx={styles.content}>
                <div
                  sx={styles.sizer}
                  style:height={`${$virtualizer.getTotalSize()}px`}
                >
                  <div
                    sx={styles.window}
                    style:transform={`translateY(${(drawn[0]?.start ?? padding) - padding}px)`}
                  >
                    {#each drawn as each (each.key)}
                      {const message = $derived(turns[each.index]!)}
                      {const mine = $derived(message.role === "user")}
                      <div
                        {@attach measure}
                        data-index={each.index}
                        sx={styles.row}
                      >
                        <Message align={mine ? "end" : "start"}>
                          <MessageContent>
                            <Bubble variant={mine ? "muted" : "ghost"}>
                              <BubbleContent>
                                {message.text}
                              </BubbleContent>
                            </Bubble>
                          </MessageContent>
                        </Message>
                      </div>
                    {/each}
                  </div>
                </div>
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </CardContent>
      </MessageScrollerProvider>
      <CardFooter sx={styles.footer}>
        <span>{drawn.length} drawn</span>
        <Button
          size="sm"
          variant="outline"
          onclick={() =>
            (turns = [...turns, turn(turns.length), turn(turns.length + 1)])
          }
        >
          Add a reply
        </Button>
      </CardFooter>
    </Card>
  </div>
</div>
