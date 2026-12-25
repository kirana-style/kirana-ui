import { Component, computed, signal } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { cardCtx } from "../../../core/context"
import {
  containerSize,
  fontSize,
  lineHeight,
  space,
  spacing,
} from "../../../core/scales"
import { theme } from "../../../core/tokens"
import { IconPlaceholder } from "../../../icons/angular"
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
import { Message, MessageContent, MessageHeader } from "../ui/message"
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
  relativeFlexFlexColGap4: css({
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: space[4],
  }),
  mxAutoH140WFullMaxWSmGap: css({
    marginInline: "auto",
    height: { "*": null, base: spacing(140) },
    width: { "*": null, base: "100%" },
    maxWidth: containerSize.sm,
    gap: { "*": null, base: space[0] },
  }),
  gap1BorderB: css({
    gap: { "*": null, base: space[1] },
    borderBottomWidth: "1px",
    borderBottomColor: theme.border,
    // Upstream's `[.border-b]:pb-(--card-spacing)`.
    paddingBottom: cardCtx.spacing,
  }),
  minH0Flex1P0: css({
    minHeight: "0",
    flex: "1 1 0%",
    paddingInline: { "*": null, base: "0" },
    paddingBlock: { "*": null, base: "0" },
  }),
  pCardSpacing: css({
    paddingInline: { "*": null, base: cardCtx.spacing },
    paddingBlock: { "*": null, base: cardCtx.spacing },
  }),
  flexFlexColItemsCenterGa: css({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: { "*": null, base: space[2] },
    borderTopWidth: "1px",
    borderTopColor: theme.border,
    // Upstream's `[.border-t]:pt-(--card-spacing)`.
    paddingTop: cardCtx.spacing,
  }),
  full: css({ width: "100%" }),
  textXsTextMutedForegroun: css({
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: theme.mutedForeground,
  }),
  mxAutoMaxWSmPx05TextCent: css({
    marginInline: "auto",
    maxWidth: containerSize.sm,
    paddingInline: spacing(0.5),
    textAlign: "center",
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    textWrap: "balance",
    color: theme.mutedForeground,
  }),
}

const currentUser = "Grace"

const initialItems = [
  {
    id: "group-1",
    type: "message",
    sender: "Grace",
    role: "participant",
    text: "@mary, the astrophage line keeps matching Venus energy output. Can you check my math?",
  },
  {
    id: "group-2",
    type: "message",
    sender: "Mary (Agent)",
    role: "assistant",
    text: "Yes. Confirmed. The curve points to a microorganism harvesting stellar energy and breeding near carbon dioxide. If @rocky agrees, this is the clue we need.",
  },
  {
    id: "group-3",
    type: "message",
    sender: "Grace",
    role: "participant",
    text: "ping @rocky",
    scrollAnchor: true,
  },
] satisfies GroupChatItem[]

const rockyMarker = {
  id: "group-4",
  type: "event",
  text: "Rocky has joined the chat",
  scrollAnchor: true,
} satisfies GroupChatItem

const rockyMessage = {
  id: "group-5",
  type: "message",
  sender: "Rocky",
  role: "participant",
  text: "Amaze. Astrophage eats light, makes heat, goes to carbon dioxide. Rocky has fuel model. Grace is smart.",
} satisfies GroupChatItem

type GroupChatItem =
  | {
      id: string
      type: "event"
      text: string
      scrollAnchor?: boolean | undefined
    }
  | {
      id: string
      type: "message"
      sender: string
      role: "assistant" | "participant"
      text: string
      scrollAnchor?: boolean | undefined
    }

type GroupChatMessageItem = Extract<GroupChatItem, { type: "message" }>

function variantOf(item: GroupChatMessageItem) {
  return item.sender === currentUser
    ? "muted"
    : item.role === "assistant"
      ? "ghost"
      : "tinted"
}

@Component({
  selector: "message-scroller-group-chat",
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
    MessageHeader,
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
        <div [sx]="styles.relativeFlexFlexColGap4">
          <div kuiCard [sx]="styles.mxAutoH140WFullMaxWSmGap">
            <div kuiCardHeader [sx]="styles.gap1BorderB">
              <div kuiCardTitle>Group Chat</div>
              <div kuiCardDescription>
                A group chat with several participants and an assistant. The
                Marker is marked as a turn.
              </div>
              <div kuiCardAction>
                <ng-container kuiTooltip>
                  <button
                    kuiButton
                    kuiTooltipTrigger
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Reset conversation"
                    [disabled]="rockyTurn() === 'idle'"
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
            <div kuiCardContent [sx]="styles.minH0Flex1P0">
              <ng-container kuiMessageScrollerProvider>
                @for (key of [demoKey()]; track key) {
                  <div kuiMessageScroller>
                    <div kuiMessageScrollerViewport>
                      <div kuiMessageScrollerContent [sx]="styles.pCardSpacing">
                        @for (item of items(); track item.id) {
                          @if (item.type === "message") {
                            <div
                              kuiMessageScrollerItem
                              [messageId]="item.id"
                              [scrollAnchor]="!!item.scrollAnchor"
                            >
                              <div
                                kuiMessage
                                [align]="
                                  item.sender === currentUser ? 'end' : 'start'
                                "
                              >
                                <div kuiMessageContent>
                                  @if (item.sender !== currentUser) {
                                    <div kuiMessageHeader>
                                      {{ item.sender }}
                                    </div>
                                  }
                                  <div kuiBubble [variant]="variantOf(item)">
                                    <div kuiBubbleContent>{{ item.text }}</div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          } @else {
                            <div
                              kuiMessageScrollerItem
                              [scrollAnchor]="!!item.scrollAnchor"
                            >
                              <div kuiMarker variant="separator">
                                <span kuiMarkerContent>{{ item.text }}</span>
                              </div>
                            </div>
                          }
                        }
                      </div>
                    </div>
                    <button kuiMessageScrollerButton></button>
                  </div>
                }
              </ng-container>
            </div>
            <div kuiCardFooter [sx]="styles.flexFlexColItemsCenterGa">
              <button
                kuiButton
                type="button"
                variant="secondary"
                [disabled]="rockyTurn() === 'message'"
                [sx]="styles.full"
                (click)="advance()"
              >
                {{
                  rockyTurn() === "idle" ? "Add Rocky" : "Send Message as Rocky"
                }}
              </button>
              <p [sx]="styles.textXsTextMutedForegroun">
                {{
                  rockyTurn() === "idle"
                    ? "This will create a marker and make it the anchor"
                    : "Now send Rocky's reply into the conversation"
                }}
              </p>
            </div>
          </div>
          <div [sx]="styles.mxAutoMaxWSmPx05TextCent">
            When a user joins, a marker is created. scrollAnchor on the marker
            marks it as the next turn
          </div>
        </div>
      </ng-container>
    </div>
  `,
})
export default class MessageScrollerGroupChat {
  protected readonly demoKey = signal(0)
  protected readonly rockyTurn = signal<"idle" | "marker" | "message">("idle")
  protected readonly items = computed<GroupChatItem[]>(() => {
    const turn = this.rockyTurn()
    return turn === "message"
      ? [...initialItems, rockyMarker, rockyMessage]
      : turn === "marker"
        ? [...initialItems, rockyMarker]
        : initialItems
  })
  protected readonly currentUser = currentUser
  protected readonly variantOf = variantOf
  protected readonly styles = styles
  protected readonly page = page

  protected reset() {
    this.rockyTurn.set("idle")
    this.demoKey.update((key) => key + 1)
  }

  protected advance() {
    this.rockyTurn.update((turn) => (turn === "idle" ? "marker" : "message"))
  }
}
