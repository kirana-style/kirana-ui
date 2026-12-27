import { For, createSignal, onMount } from "solid-js"
import { css } from "@kirana-style/core"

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
import { createVirtualizer } from "@tanstack/solid-virtual"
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

export default function MessageScrollerVirtualized() {
  const [turns, setTurns] = createSignal(history)
  // The viewport, which scrolls.
  let viewport: HTMLDivElement | undefined
  // The messages start below the content's padding, which each style sets.
  const [padding, setPadding] = createSignal(0)
  onMount(() => {
    const content = viewport?.firstElementChild
    if (content) setPadding(parseFloat(getComputedStyle(content).paddingTop))
  })

  const virtualizer = createVirtualizer({
    get count() {
      return turns().length
    },
    getScrollElement: () => viewport ?? null,
    estimateSize: () => 56,
    getItemKey: (index) => turns()[index]?.id ?? index,
    overscan: 8,
    // A transcript is read from its end: the place holds as rows above are measured, and a
    // message added while the reader is at the end is followed.
    anchorTo: "end",
    followOnAppend: true,
    get scrollMargin() {
      return padding()
    },
  })
  const drawn = () => virtualizer.getVirtualItems()

  return (
    <div sx={page.example}>
      <div sx={styles.div}>
        <Card sx={styles.card}>
          <CardHeader sx={styles.cardHeader}>
            <CardTitle>Long transcript</CardTitle>
            <CardDescription>
              {turns().length.toLocaleString("en-US")} messages, only the ones
              in view drawn.
            </CardDescription>
          </CardHeader>
          {/*
           * The scroller follows the end too: TanStack Virtual keeps the reader at the end as
           * rows are measured, but not when the viewport itself changes height (the header
           * taking another line once the page's font arrives, a window made smaller), and it
           * follows a message added only within a pixel of the end.
           */}
          <MessageScrollerProvider autoScroll>
            <CardContent sx={styles.cardContent}>
              <MessageScroller>
                <MessageScrollerViewport
                  ref={(element: HTMLDivElement) => {
                    viewport = element
                  }}
                >
                  <MessageScrollerContent sx={styles.content}>
                    <div
                      sx={styles.sizer}
                      style={{ height: `${virtualizer.getTotalSize()}px` }}
                    >
                      <div
                        sx={styles.window}
                        style={{
                          transform: `translateY(${(drawn()[0]?.start ?? padding()) - padding()}px)`,
                        }}
                      >
                        {/* Each row is kept by its index, as the adapter keeps its items. */}
                        <For each={drawn()}>
                          {(each) => {
                            const message = () => turns()[each.index]!
                            const mine = () => message().role === "user"
                            return (
                              <div
                                ref={virtualizer.measureElement}
                                data-index={each.index}
                                sx={styles.row}
                              >
                                <Message align={mine() ? "end" : "start"}>
                                  <MessageContent>
                                    <Bubble
                                      variant={mine() ? "muted" : "ghost"}
                                    >
                                      <BubbleContent>
                                        {message().text}
                                      </BubbleContent>
                                    </Bubble>
                                  </MessageContent>
                                </Message>
                              </div>
                            )
                          }}
                        </For>
                      </div>
                    </div>
                  </MessageScrollerContent>
                </MessageScrollerViewport>
                <MessageScrollerButton />
              </MessageScroller>
            </CardContent>
          </MessageScrollerProvider>
          <CardFooter sx={styles.footer}>
            <span>{drawn().length} drawn</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                setTurns((all) => [
                  ...all,
                  turn(all.length),
                  turn(all.length + 1),
                ])
              }
            >
              Add a reply
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
