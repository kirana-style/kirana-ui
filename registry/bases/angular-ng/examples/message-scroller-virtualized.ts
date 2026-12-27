import {
  Component,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  signal,
  viewChild,
  viewChildren,
} from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { injectVirtualizer } from "@tanstack/angular-virtual"

import { cardCtx } from "../../../core/context"
import {
  containerSize,
  fontSize,
  lineHeight,
  space,
} from "../../../core/scales"
import { theme } from "../../../core/tokens"
import { page } from "../../../styles/page.styles"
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

@Component({
  selector: "message-scroller-virtualized",
  imports: [
    Bubble,
    BubbleContent,
    Button,
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
    Message,
    MessageContent,
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerProvider,
    MessageScrollerViewport,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <div [sx]="styles.div">
        <div kuiCard [sx]="styles.card">
          <div kuiCardHeader [sx]="styles.cardHeader">
            <div kuiCardTitle>Long transcript</div>
            <div kuiCardDescription>
              {{ count() }} messages, only the ones in view drawn.
            </div>
          </div>
          <!--
            The scroller follows the end too: TanStack Virtual keeps the reader at the end as
            rows are measured, but not when the viewport itself changes height (the header
            taking another line once the page's font arrives, a window made smaller), and it
            follows a message added only within a pixel of the end.
          -->
          <ng-container kuiMessageScrollerProvider autoScroll>
            <div kuiCardContent [sx]="styles.cardContent">
              <div kuiMessageScroller>
                <div kuiMessageScrollerViewport #viewport>
                  <div kuiMessageScrollerContent #content [sx]="styles.content">
                    <div
                      [sx]="styles.sizer"
                      [style.height.px]="virtualizer.getTotalSize()"
                    >
                      <div [sx]="styles.window" [style.transform]="offset()">
                        @for (each of drawn(); track each.key) {
                          <div
                            #row
                            [attr.data-index]="each.index"
                            [sx]="styles.row"
                          >
                            <div
                              kuiMessage
                              [align]="
                                each.turn.role === 'user' ? 'end' : 'start'
                              "
                            >
                              <div kuiMessageContent>
                                <div
                                  kuiBubble
                                  [variant]="
                                    each.turn.role === 'user'
                                      ? 'muted'
                                      : 'ghost'
                                  "
                                >
                                  <div kuiBubbleContent>
                                    {{ each.turn.text }}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        }
                      </div>
                    </div>
                  </div>
                </div>
                <button kuiMessageScrollerButton></button>
              </div>
            </div>
          </ng-container>
          <div kuiCardFooter [sx]="styles.footer">
            <span>{{ drawn().length }} drawn</span>
            <button kuiButton size="sm" variant="outline" (click)="addReply()">
              Add a reply
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class MessageScrollerVirtualized {
  readonly #turns = signal(history)
  // The viewport, which scrolls.
  private readonly viewport = viewChild("viewport", { read: ElementRef })
  private readonly content = viewChild("content", { read: ElementRef })
  // The messages start below the content's padding, which each style sets.
  readonly #padding = signal(0)

  protected readonly virtualizer = injectVirtualizer(() => {
    const turns = this.#turns()
    return {
      scrollElement: this.viewport()?.nativeElement as HTMLElement | undefined,
      count: turns.length,
      estimateSize: () => 56,
      getItemKey: (index: number) => turns[index]?.id ?? index,
      overscan: 8,
      // A transcript is read from its end: the place holds as rows above are measured, and a
      // message added while the reader is at the end is followed.
      anchorTo: "end" as const,
      followOnAppend: true,
      scrollMargin: this.#padding(),
    }
  })

  protected readonly drawn = computed(() =>
    this.virtualizer.getVirtualItems().map((each) => ({
      index: each.index,
      key: each.key,
      turn: this.#turns()[each.index]!,
    }))
  )
  protected readonly offset = computed(() => {
    const padding = this.#padding()
    const start = this.virtualizer.getVirtualItems()[0]?.start ?? padding
    return `translateY(${start - padding}px)`
  })
  protected readonly count = computed(() =>
    this.#turns().length.toLocaleString("en-US")
  )

  private readonly rowElements = viewChildren("row", { read: ElementRef })

  protected readonly styles = styles
  protected readonly page = page

  constructor() {
    afterNextRender(() => {
      const content = this.content()?.nativeElement as HTMLElement | undefined
      if (content)
        this.#padding.set(parseFloat(getComputedStyle(content).paddingTop))
    })
    // Each message drawn is measured, and followed as its size changes.
    afterRenderEffect(() => {
      for (const row of this.rowElements())
        this.virtualizer.measureElement(row.nativeElement as HTMLElement)
    })
  }

  protected addReply() {
    this.#turns.update((all) => [
      ...all,
      turn(all.length),
      turn(all.length + 1),
    ])
  }
}
