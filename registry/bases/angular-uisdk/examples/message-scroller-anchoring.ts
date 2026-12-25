import { Component, signal } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { cardCtx } from "../../../core/context"
import {
  containerSize,
  fontSize,
  lineHeight,
  space,
} from "../../../core/scales"
import { theme } from "../../../core/tokens"
import { IconPlaceholder } from "../../../icons/angular"
import { page } from "../../../styles/page.styles"
import { MessageAnimated } from "../components/message-animated"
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
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../ui/empty"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "../ui/message-scroller"
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group"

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
    borderBottomWidth: { "*": null, base: "1px" },
    // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
    borderBottomColor: theme.border,
    borderStyle: { "*": null, base: "solid" },
    // Upstream's `[.border-b]:pb-(--card-spacing)`.
    paddingBottom: cardCtx.spacing,
  }),
  cardContent: css({
    minHeight: { "*": null, base: space["0"] },
    flex: "1 1 0%",
    overflow: { "*": null, base: "hidden" },
    padding: { "*": null, base: space["0"] },
  }),
  empty: css({
    height: { "*": null, base: "100%" },
  }),
  messageScrollerContent: css({
    padding: { "*": null, base: cardCtx.spacing },
  }),
  button: css({
    marginLeft: { "*": null, base: "auto" },
  }),
  span: css({
    borderWidth: "0",
    clipPath: "inset(50%)",
    height: "1px",
    margin: "-1px",
    overflow: "hidden",
    padding: "0",
    position: "absolute",
    whiteSpace: "nowrap",
    width: "1px",
  }),
  div2: css({
    marginInline: "auto",
    maxWidth: containerSize.xs,
    paddingInline: space["0.5"],
    textAlign: "center",
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: theme.mutedForeground,
  }),
}

type AnchorRole = "user" | "assistant"

type ChatMessage = {
  id: string
  role: AnchorRole
  text: string
}

const scriptedMessages: ChatMessage[] = [
  {
    id: "anchor-1-user",
    role: "user",
    text: "Can you show me how anchoring behaves when a new prompt starts the turn?",
  },
  {
    id: "anchor-1-assistant",
    role: "assistant",
    text: "Append the user prompt first, then append the assistant response. With User selected, the prompt settles near the top and the assistant response fills in below it.",
  },
  {
    id: "anchor-2-user",
    role: "user",
    text: "What changes when assistant messages are the anchor?",
  },
  {
    id: "anchor-2-assistant",
    role: "assistant",
    text: "Now each assistant response is the item `MessageScroller` keeps in view. This is useful when the reply is the moment you want readers to land on after each turn.",
  },
  {
    id: "anchor-3-user",
    role: "user",
    text: "Can I switch roles and keep adding turns?",
  },
  {
    id: "anchor-3-assistant",
    role: "assistant",
    text: "Yes. The next appended message with the selected role becomes the anchor, so you can compare user and assistant anchoring without resetting the demo.",
  },
]

@Component({
  selector: "message-scroller-anchoring",
  imports: [
    Button,
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
    Empty,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
    MessageAnimated,
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerProvider,
    MessageScrollerViewport,
    ToggleGroup,
    ToggleGroupItem,
    IconPlaceholder,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <div [sx]="styles.div">
        <div kuiCard [sx]="styles.card">
          <div kuiCardHeader [sx]="styles.cardHeader">
            <div kuiCardTitle>Anchoring Turns</div>
            <div kuiCardDescription>
              Choose which role settles near the top edge.
            </div>
            <div kuiCardAction>
              <button
                kuiButton
                type="button"
                variant="outline"
                size="icon"
                aria-label="Reset anchored turns"
                [disabled]="messages().length === 0"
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
            </div>
          </div>
          <div kuiCardContent [sx]="styles.cardContent">
            @if (messages().length === 0) {
              <div kuiEmpty [sx]="styles.empty">
                <div kuiEmptyHeader>
                  <div kuiEmptyMedia variant="icon">
                    <svg
                      iconPlaceholder
                      lucide="MessageCircleDashedIcon"
                      tabler="IconMessageCircle"
                      hugeicons="BubbleChatIcon"
                      phosphor="ChatCircleDotsIcon"
                      remixicon="RiChat3Line"
                    ></svg>
                  </div>
                  <div kuiEmptyTitle>No anchored messages yet</div>
                  <div kuiEmptyDescription>
                    Send the first message to see the selected role anchor.
                  </div>
                </div>
              </div>
            } @else {
              <ng-container kuiMessageScrollerProvider>
                <div kuiMessageScroller>
                  <div kuiMessageScrollerViewport>
                    <div
                      kuiMessageScrollerContent
                      [sx]="styles.messageScrollerContent"
                    >
                      @for (message of messages(); track message.id) {
                        <div
                          kuiMessageAnimated
                          [message]="message"
                          [scrollAnchor]="message.role === anchorRole()"
                          userVariant="muted"
                          assistantVariant="ghost"
                        ></div>
                      }
                    </div>
                  </div>
                  <button kuiMessageScrollerButton></button>
                </div>
              </ng-container>
            }
          </div>
          <div kuiCardFooter>
            <div
              kuiToggleGroup
              aria-label="Select scroll anchor role"
              [value]="[anchorRole()]"
              (valueChange)="chooseRole($event[0])"
            >
              <button
                kuiToggleGroupItem
                value="user"
                aria-label="Anchor user messages"
              >
                User
              </button>
              <button
                kuiToggleGroupItem
                value="assistant"
                aria-label="Anchor assistant messages"
              >
                Assistant
              </button>
            </div>
            <button
              kuiButton
              type="button"
              size="icon"
              [sx]="styles.button"
              [disabled]="!nextMessage()"
              (click)="send()"
            >
              <svg
                iconPlaceholder
                lucide="ArrowUpIcon"
                tabler="IconArrowUp"
                hugeicons="ArrowUp02Icon"
                phosphor="ArrowUpIcon"
                remixicon="RiArrowUpLine"
              ></svg>
              <span [sx]="styles.span">Send Message</span>
            </button>
          </div>
        </div>
        <div [sx]="styles.div2">
          Toggle the anchor role, then send messages to compare where turns
          settle.
        </div>
      </div>
    </div>
  `,
})
export default class MessageScrollerAnchoring {
  protected readonly anchorRole = signal<AnchorRole>("user")
  protected readonly messages = signal<ChatMessage[]>([])
  protected readonly messageIndex = signal(0)
  protected readonly styles = styles
  protected readonly page = page

  protected nextMessage() {
    return scriptedMessages[this.messageIndex()]
  }

  protected reset() {
    this.messages.set([])
    this.messageIndex.set(0)
  }

  protected chooseRole(value: string | undefined) {
    if (value === "user" || value === "assistant") {
      this.anchorRole.set(value)
      this.reset()
    }
  }

  protected send() {
    const next = this.nextMessage()
    if (!next) return
    this.messages.update((current) => [...current, next])
    this.messageIndex.update((index) => index + 1)
  }
}
