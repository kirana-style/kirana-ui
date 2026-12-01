import { Component, computed, signal } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css, select } from "@kirana-style/core"
import { toast } from "ngx-sonner"
import { cardCtx } from "../../../core/context"
import {
  containerSize,
  fontSize,
  lineHeight,
  space,
} from "../../../core/scales"
import { theme } from "../../../core/tokens"
import { IconPlaceholder } from "../../../icons/angular"
import { createChat, getMessageText } from "../../../lib/tanstack-ai"
import { page } from "../../../styles/page.styles"
import { Bubble, BubbleContent } from "../ui/bubble"
import { Button } from "../ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card"
import { Marker, MarkerContent } from "../ui/marker"
import { Message, MessageContent } from "../ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "../ui/message-scroller"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip"

const styles = {
  div: css({
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: space[4],
  }),
  card: css({
    marginInline: { "*": null, base: "auto" },
    height: { "*": null, base: "35rem" },
    width: { "*": null, base: "100%" },
    maxWidth: { "*": null, base: containerSize.sm },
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
  cardFooter: css({
    display: { "*": null, base: "flex" },
    flexDirection: { "*": null, base: "column" },
    alignItems: { "*": null, base: "center" },
    gap: { "*": null, base: space[2] },
    borderStyle: { "*": null, base: "solid" },
    borderTopWidth: { "*": null, base: "1px" },
    // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
    borderTopColor: theme.border,
    // Upstream's `[.border-t]:pt-(--card-spacing)`.
    paddingTop: cardCtx.spacing,
  }),
  button: css({
    width: "100%",
  }),
  p2: css({
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: theme.mutedForeground,
  }),
  div2: css({
    marginInline: "auto",
    maxWidth: containerSize.sm,
    paddingInline: space["0.5"],
    textAlign: "center",
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    textWrap: "balance",
    color: theme.mutedForeground,
  }),
}

const chat = createChat()
  .user("Can you summarize the incident channel?")
  .assistant(
    "The first alert was a delayed export job. It started backing up around 09:42 UTC and triggered the warning once the retry queue crossed the threshold.\n\nNo customer-facing checkout paths were affected, but exports for larger workspaces were running about 12 minutes behind."
  )
  .user("Was checkout affected?")
  .assistant(
    "No checkout errors were reported. Payment authorization, order creation, and confirmation emails stayed inside their normal latency bands.\n\nThe only elevated metric was export queue depth, which maps to analytics downloads instead of checkout."
  )
  .user("What changed in the last deploy?")
  .assistant(
    "Only the export queue worker changed. The deploy moved large CSV jobs onto the shared retry policy, which made each failed attempt hold a worker slot longer than before.\n\nThe app deploy did not include checkout, pricing, or billing API changes."
  )
  .user("Do we need to roll back?")
  .assistant(
    "Not yet. Queue depth is recovering after we reduced retry concurrency, and the oldest pending job is now under five minutes old.\n\nKeep rollback ready if the queue starts climbing again, but the current trend points toward recovery."
  )
  .user("Keep watching for customer-visible issues.")
  .assistant(
    "I will watch the queue and support tags for another 15 minutes. I am tracking export failures, delayed download requests, and any support thread that mentions missing reports.\n\nIf those stay quiet through the next batch window, we can close this as an internal degradation."
  )

const history = chat.get()
const INITIAL_VISIBLE_COUNT = 5

@Component({
  selector: "message-scroller-load-history-tanstack-ai",
  imports: [
    Bubble,
    BubbleContent,
    Button,
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
    Marker,
    MarkerContent,
    Message,
    MessageContent,
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerItem,
    MessageScrollerProvider,
    MessageScrollerViewport,
    Tooltip,
    TooltipContent,
    TooltipTrigger,
    IconPlaceholder,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <ng-container kuiMessageScrollerProvider>
        <div [sx]="styles.div">
          <div kuiCard [sx]="styles.card">
            <div kuiCardHeader [sx]="styles.cardHeader">
              <div kuiCardTitle>Load History</div>
              <div kuiCardDescription>Prepended messages keep your place.</div>
              <div kuiCardAction>
                <ng-container kuiTooltip>
                  <button
                    kuiButton
                    kuiTooltipTrigger
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Reset loaded messages"
                    [disabled]="visibleCount() === INITIAL_VISIBLE_COUNT"
                    (click)="reset()"
                  >
                    <svg
                      iconPlaceholder
                      lucide="RotateCwIcon"
                      tabler="IconRotateClockwise2"
                      hugeicons="Rotate01Icon"
                      phosphor="ArrowClockwiseIcon"
                      remixicon="RiRefreshLine"
                    ></svg>
                  </button>
                  <div kuiTooltipContent>
                    <p>Reset</p>
                  </div>
                </ng-container>
              </div>
            </div>
            <div kuiCardContent [sx]="styles.cardContent">
              @for (key of [demoKey()]; track key) {
                <div kuiMessageScroller>
                  <div kuiMessageScrollerViewport>
                    <div
                      kuiMessageScrollerContent
                      [sx]="styles.messageScrollerContent"
                    >
                      @for (message of visibleMessages(); track message.id) {
                        <div kuiMessageScrollerItem [messageId]="message.id">
                          <div
                            kuiMessage
                            [align]="message.role === 'user' ? 'end' : 'start'"
                          >
                            <div kuiMessageContent>
                              <div
                                kuiBubble
                                [variant]="
                                  message.role === 'user' ? 'muted' : 'ghost'
                                "
                              >
                                <div
                                  kuiBubbleContent
                                  [sx]="styles.bubbleContent"
                                >
                                  @for (
                                    paragraph of paragraphs(message);
                                    track $index
                                  ) {
                                    <p [sx]="styles.p">{{ paragraph }}</p>
                                  }
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      }
                      <div kuiMessageScrollerItem [scrollAnchor]="false">
                        <div kuiMarker variant="separator">
                          <span kuiMarkerContent>End of Conversation</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <button kuiMessageScrollerButton></button>
                </div>
              }
            </div>
            <div kuiCardFooter [sx]="styles.cardFooter">
              <button
                kuiButton
                type="button"
                variant="secondary"
                [disabled]="!canLoadHistory()"
                [sx]="styles.button"
                (click)="loadHistory()"
              >
                {{ canLoadHistory() ? "Load History" : "History Loaded" }}
              </button>
              <p [sx]="styles.p2">
                Restore earlier messages while keeping your place.
              </p>
            </div>
          </div>
          <div [sx]="styles.div2">
            Click Load History to load the entire conversation
          </div>
        </div>
      </ng-container>
    </div>
  `,
})
export default class MessageScrollerLoadHistoryTanstackAi {
  protected readonly demoKey = signal(0)
  protected readonly visibleCount = signal(INITIAL_VISIBLE_COUNT)
  protected readonly visibleMessages = computed(() =>
    history.slice(-this.visibleCount())
  )
  protected readonly canLoadHistory = computed(
    () => this.visibleCount() < history.length
  )
  protected readonly INITIAL_VISIBLE_COUNT = INITIAL_VISIBLE_COUNT
  protected readonly styles = styles
  protected readonly page = page

  protected paragraphs(message: (typeof history)[number]) {
    return getMessageText(message)
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean)
  }

  protected reset() {
    this.visibleCount.set(INITIAL_VISIBLE_COUNT)
    this.demoKey.update((key) => key + 1)
  }

  protected loadHistory() {
    this.visibleCount.set(history.length)
    toast("History loaded", {
      description: "Scroll up to see earlier messages.",
    })
  }
}
