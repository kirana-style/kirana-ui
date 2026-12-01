import { injectChat } from "@tanstack/ai-angular"
import { Component, computed, signal } from "@angular/core"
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
import { createChat } from "../../../lib/tanstack-ai"
import { page } from "../../../styles/page.styles"
import { MessageAnimated } from "../components/message-animated"
import { MESSAGE_ANIMATIONS } from "../components/message-animations"
import type { MessageAnimationId } from "../components/message-animations"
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select"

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
  cardAction: css({
    display: { "*": null, base: "flex" },
    alignItems: { "*": null, base: "center" },
    gap: { "*": null, base: space[2] },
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
  cardFooter: css({
    borderStyle: { "*": null, base: "solid" },
    borderTopWidth: { "*": null, base: "1px" },
    // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
    borderTopColor: theme.border,
    // Upstream's `[.border-t]:pt-(--card-spacing)`.
    paddingTop: cardCtx.spacing,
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
  .user("Can user messages pop in like iMessage without breaking anchoring?")
  .sleep(1000)
  .assistant(
    "Yes. Animate the user row with transform and opacity, and let the assistant response stream normally below it.\n\nThat keeps the row measurement predictable while still giving the newly sent bubble a more tactile entrance."
  )
  .user("What makes the animation feel more like iMessage?")
  .sleep(1000)
  .assistant(
    "Use a quick spring from the trailing edge: a little scale, a small upward move, and no layout animation.\n\nThe bubble feels tactile, but the measured row stays predictable, so anchoring and auto-scroll do not have to fight a changing layout."
  )
  .user("Can I switch between presets while testing the same thread?")
  .sleep(1000)
  .assistant(
    "Yes. Keep the conversation in place while you change the preset, then send the next message to compare the new entrance against the same context.\n\nThat makes it easier to judge the difference between a subtle fade, a snappy pop, and a more dramatic 3D tilt without rebuilding the scenario each time."
  )

const initialMessages = chat.get(0)
const connection = chat.transport({ delayMs: 15 })

const presetItems = Object.values(MESSAGE_ANIMATIONS).map((animation) => ({
  value: animation.id,
  label: animation.name,
}))

@Component({
  selector: "message-scroller-animation-tanstack-ai",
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
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
    IconPlaceholder,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <div [sx]="styles.div">
        <div kuiCard [sx]="styles.card">
          <div kuiCardHeader [sx]="styles.cardHeader">
            <div kuiCardTitle>Animation</div>
            <div kuiCardDescription>
              Choose how user messages are animated when they are added to the
              conversation.
            </div>
            <div kuiCardAction [sx]="styles.cardAction">
              <button
                kuiButton
                type="button"
                variant="outline"
                size="icon"
                aria-label="Reset animated messages"
                [disabled]="messages().length === 0 || busy()"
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
                  <div kuiEmptyTitle>No Messages Yet</div>
                  <div kuiEmptyDescription>
                    Click the button below to send the first message.
                  </div>
                </div>
              </div>
            } @else {
              <ng-container kuiMessageScrollerProvider>
                <div kuiMessageScroller>
                  <div kuiMessageScrollerViewport>
                    <div
                      kuiMessageScrollerContent
                      [attr.aria-busy]="busy()"
                      [sx]="styles.messageScrollerContent"
                    >
                      @for (message of messages(); track message.id) {
                        <div
                          kuiMessageAnimated
                          [message]="message"
                          [animationPreset]="preset()"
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
          <div kuiCardFooter [sx]="styles.cardFooter">
            <div
              kuiSelect
              [items]="presetItems"
              [value]="presetId()"
              (valueChange)="presetId.set($any($event))"
            >
              <button kuiSelectTrigger aria-label="Animation preset">
                <span kuiSelectValue>{{ preset().name }}</span>
              </button>
              <div kuiSelectContent align="start" side="top">
                <div kuiSelectGroup>
                  @for (animation of presetItems; track animation.value) {
                    <div kuiSelectItem [value]="animation.value">
                      {{ animation.label }}
                    </div>
                  }
                </div>
              </div>
            </div>
            <button
              kuiButton
              type="button"
              size="icon"
              [sx]="styles.button"
              [disabled]="!nextMessage() || busy()"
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
          Select an animation then click send to see it in action.
        </div>
      </div>
    </div>
  `,
})
export default class MessageScrollerAnimationTanstackAi {
  protected readonly chat = injectChat({
    initialMessages,
    connection,
    threadId: "message-scroller-animation",
  })
  protected readonly messages = computed(() => this.chat.messages())
  protected readonly status = computed(() => this.chat.status())
  protected readonly presetId = signal<MessageAnimationId>("fade")
  protected readonly preset = computed(
    () => MESSAGE_ANIMATIONS[this.presetId()]
  )
  protected readonly nextMessage = computed(() => chat.next(this.messages()))
  protected readonly busy = computed(
    () => this.status() === "submitted" || this.status() === "streaming"
  )
  protected readonly presetItems = presetItems
  protected readonly styles = styles
  protected readonly page = page

  protected reset() {
    this.chat.setMessages(initialMessages)
  }

  protected send() {
    const next = this.nextMessage()
    if (!next || this.busy()) return
    void this.chat.append(next)
  }
}
