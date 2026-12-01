import { Component, computed } from "@angular/core"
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
import { radius, theme } from "../../../core/tokens"
import { page } from "../../../styles/page.styles"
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
  useMessageScrollerScrollable,
} from "../ui/message-scroller"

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
  pointerEventsNoneAbsolut: css({
    pointerEvents: "none",
    position: "absolute",
    left: space[3],
    right: space[3],
    top: space[3],
    zIndex: 10,
    display: "flex",
    flexWrap: "wrap",
    gap: spacing(1.5),
  }),
  roundedFullBorderBgBackg: css({
    borderRadius: radius.full,
    borderWidth: "1px",
    borderColor: { base: theme.border, '[data-on="true"]': "transparent" },
    backgroundColor: {
      base: theme.background,
      '[data-on="true"]': theme.primary,
    },
    paddingInline: space[2],
    paddingBlock: spacing(0.5),
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: {
      base: theme.mutedForeground,
      '[data-on="true"]': theme.primaryForeground,
    },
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

/** The status bar, inside the scroller: what the scrollable hook says, as chips. */
@Component({
  selector: "[messageScrollerStateBar]",
  imports: [SxDirective],
  template: `
    @for (state of states(); track state.label) {
      <span [attr.data-on]="state.on" [sx]="styles.roundedFullBorderBgBackg">
        {{ state.label }}
      </span>
    }
  `,
})
class StatusBar {
  readonly #scrollable = useMessageScrollerScrollable()
  protected readonly states = computed(() => {
    const { start, end } = this.#scrollable()
    return [
      { label: "At top", on: !start },
      { label: "At bottom", on: !end },
      { label: "Older above", on: start },
      { label: "Newer below", on: end },
    ]
  })
  protected readonly styles = styles
}

@Component({
  selector: "message-scroller-state",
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
    StatusBar,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <div kuiCard [sx]="styles.mxAutoH112WFullMaxWMdGap">
        <div kuiCardHeader [sx]="styles.borderB">
          <div kuiCardTitle>Scroll State</div>
          <div kuiCardDescription>
            Read scroll state in JavaScript with the state hook.
          </div>
        </div>
        <div kuiCardContent [sx]="styles.minH0Flex1P0">
          <ng-container
            kuiMessageScrollerProvider
            defaultScrollPosition="start"
          >
            <div kuiMessageScroller>
              <div
                messageScrollerStateBar
                [sx]="styles.pointerEventsNoneAbsolut"
              ></div>
              <div kuiMessageScrollerViewport>
                <div kuiMessageScrollerContent [sx]="styles.gap4P4Pt12">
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
                              message.role === 'user' ? 'default' : 'muted'
                            "
                          >
                            <div kuiBubbleContent>{{ message.text }}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              </div>
              <button kuiMessageScrollerButton></button>
            </div>
          </ng-container>
        </div>
      </div>
    </div>
  `,
})
export default class MessageScrollerState {
  protected readonly messages = messages
  protected readonly styles = styles
  protected readonly page = page
}
