import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css, select } from "@kirana-style/core"
import { cardCtx } from "../../../core/context"
import {
  containerSize,
  duration,
  easing,
  fontSize,
  lineHeight,
  space,
} from "../../../core/scales"
import { radius, theme } from "../../../core/tokens"
import { createChat, getMessageText } from "../../../lib/tanstack-ai"
import { page } from "../../../styles/page.styles"
import { Bubble, BubbleContent } from "../ui/bubble"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../ui/hover-card"
import { Message, MessageContent } from "../ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScroller,
  useMessageScrollerVisibility,
} from "../ui/message-scroller"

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
  transcriptOutlineButton: css({
    display: { "*": null, base: "flex" },
    height: { "*": null, base: space[9] },
    width: { "*": null, base: space[9] },
    flexDirection: { "*": null, base: "column" },
    alignItems: { "*": null, base: "center" },
    justifyContent: { "*": null, base: "center" },
    gap: { "*": null, base: space[1] },
    borderRadius: { "*": null, base: radius.md },
    transitionDuration: duration[150],
    transitionProperty:
      "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke",
    transitionTimingFunction: easing.inOut,
    outlineStyle: { "*": null, base: "none" },

    boxShadow: {
      ":focus-visible": `0 0 0 3px color-mix(in oklab, ${theme.ring} 50%, transparent)`,
    },
  }),
  transcriptOutlineSpan: css({
    height: { "*": null, base: space["0.5"] },
    width: { "*": null, base: space[4] },
    borderRadius: { "*": null, base: radius.full },
    backgroundColor: {
      base: `color-mix(in oklab, ${theme.mutedForeground} 40%, transparent)`,
      '[data-current="true"]': theme.foreground,
    },
  }),
  transcriptOutlineHoverCardContent: css({
    display: { "*": null, base: "flex" },
    width: { "*": null, base: space[64] },
    flexDirection: { "*": null, base: "column" },
    gap: { "*": null, base: space[1] },
    borderRadius: { "*": null, base: radius["2xl"] },
    padding: { "*": null, base: space[1] },
  }),
  transcriptOutlineButton2: css({
    display: "flex",
    minHeight: space[7],
    alignItems: "center",
    borderRadius: radius.xl,
    paddingInline: space[2],
    paddingBlock: space["1.5"],
    textAlign: "left",
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    transitionDuration: duration[150],
    transitionProperty:
      "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke",
    transitionTimingFunction: easing.inOut,
    outlineStyle: "none",

    backgroundColor: {
      ":hover": theme.accent,
      ":focus-visible": theme.accent,
      '[aria-current="true"]': theme.accent,
    },
    color: {
      ":hover": theme.accentForeground,
      ":focus-visible": theme.accentForeground,
      '[aria-current="true"]': theme.accentForeground,
    },
  }),
  transcriptOutlineSpan2: css({
    WebkitLineClamp: "1",
    WebkitBoxOrient: "vertical",
    display: "-webkit-box",
    overflow: "hidden",
    minWidth: space["0"],
  }),
}

const chat = createChat()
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

function getTrimmedMessageText(message: (typeof userMessages)[number]) {
  const text = getMessageText(message)

  return text.length > 42 ? `${text.slice(0, 39)}...` : text
}

function paragraphsOf(message: (typeof messages)[number]) {
  return getMessageText(message)
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

/** The outline, inside the provider: it reads the anchored turn in view and jumps to one. */
@Component({
  selector: "message-scroller-visibility-tanstack-ai-outline",
  imports: [HoverCard, HoverCardContent, HoverCardTrigger, SxDirective],
  host: { style: "display: contents" },
  template: `
    <ng-container kuiHoverCard>
      <button
        kuiHoverCardTrigger
        type="button"
        aria-label="Open transcript outline"
        [sx]="styles.transcriptOutlineButton"
      >
        @for (message of userMessages; track message.id) {
          <span
            [attr.data-current]="message.id === visibility().currentAnchorId"
            [sx]="styles.transcriptOutlineSpan"
          ></span>
        }
      </button>
      <div
        kuiHoverCardContent
        align="center"
        side="left"
        [sideOffset]="-28"
        [sx]="styles.transcriptOutlineHoverCardContent"
      >
        @for (message of userMessages; track message.id) {
          <button
            type="button"
            [attr.aria-current]="
              visibility().currentAnchorId === message.id ? 'location' : null
            "
            [sx]="styles.transcriptOutlineButton2"
            (click)="
              scroller.scrollToMessage(message.id, {
                align: 'start',
                behavior: 'smooth',
              })
            "
          >
            <span [sx]="styles.transcriptOutlineSpan2">
              {{ trimmed(message) }}
            </span>
          </button>
        }
      </div>
    </ng-container>
  `,
})
class TranscriptOutline {
  protected readonly scroller = useMessageScroller()
  protected readonly visibility = useMessageScrollerVisibility()
  protected readonly userMessages = userMessages
  protected readonly trimmed = getTrimmedMessageText
  protected readonly styles = styles
}

@Component({
  selector: "message-scroller-visibility-tanstack-ai",
  imports: [
    Bubble,
    BubbleContent,
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    Message,
    MessageContent,
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerItem,
    MessageScrollerProvider,
    MessageScrollerViewport,
    TranscriptOutline,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <ng-container kuiMessageScrollerProvider [scrollMargin]="12">
        <div [sx]="styles.div">
          <div [sx]="styles.div2">
            <div kuiCard [sx]="styles.card">
              <div kuiCardHeader [sx]="styles.cardHeader">
                <div kuiCardTitle>Transcript Outline</div>
                <div kuiCardDescription>Track the current anchored turn.</div>
              </div>
              <div kuiCardContent [sx]="styles.cardContent">
                <div kuiMessageScroller>
                  <div kuiMessageScrollerViewport>
                    <div
                      kuiMessageScrollerContent
                      [sx]="styles.messageScrollerContent"
                    >
                      @for (message of messages; track message.id) {
                        <div
                          kuiMessageScrollerItem
                          [messageId]="message.id"
                          [scrollAnchor]="message.role === 'user'"
                        >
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
                    </div>
                  </div>
                  <button kuiMessageScrollerButton></button>
                </div>
              </div>
            </div>
            <div [sx]="styles.div3">
              <message-scroller-visibility-tanstack-ai-outline />
            </div>
          </div>
          <div [sx]="styles.div4">
            Open the outline to jump between anchored turns as you read.
          </div>
        </div>
      </ng-container>
    </div>
  `,
})
export default class MessageScrollerVisibilityTanstackAi {
  protected readonly messages = messages
  protected readonly paragraphs = paragraphsOf
  protected readonly styles = styles
  protected readonly page = page
}
