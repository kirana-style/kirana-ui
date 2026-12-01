import { Component, computed } from "@angular/core"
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
import { page } from "../../../styles/page.styles"
import { MessageAnimated } from "../components/message-animated"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScrollerScrollable,
} from "../ui/message-scroller"

const styles = {
  div: css({
    marginInline: "auto",
    display: "flex",
    width: "100%",
    maxWidth: containerSize.sm,
    flexDirection: "column",
    gap: space[4],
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
    gap: { "*": null, base: space[4] },
    padding: { "*": null, base: cardCtx.spacing },
  }),
  div2: css({
    paddingInline: space["0.5"],
    textAlign: "center",
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: theme.mutedForeground,
  }),
  scrollStateFooterCardFooter: css({
    justifyContent: { "*": null, base: "center" },
    borderStyle: { "*": null, base: "solid" },
    borderTopWidth: { "*": null, base: "1px" },
    // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
    borderTopColor: theme.border,
    textAlign: { "*": null, base: "center" },
    fontSize: { "*": null, base: fontSize.sm },
    lineHeight: lineHeight.sm,
    color: theme.mutedForeground,
    // Upstream's `[.border-t]:pt-(--card-spacing)`.
    paddingTop: cardCtx.spacing,
  }),
}

const messages = Array.from({ length: 12 }, (_, index) => ({
  id: `scrollable-${index + 1}`,
  role: index % 2 === 0 ? "user" : "assistant",
  text:
    index % 2 === 0
      ? `Review scroll checkpoint ${index + 1}.`
      : `Checkpoint ${index + 1} is synced. The scrollable hook updates as the viewport moves.\n\nWhen the reader is at the first message, the footer should only point them down. Once they move into the middle of the transcript, it should explain that both directions are available.\n\nAt the latest message, the footer should switch again and only point them back up.`,
})) satisfies Array<{
  id: string
  role: "user" | "assistant"
  text: string
}>

function getScrollStatus({ start, end }: { start: boolean; end: boolean }) {
  if (start && end) {
    return "You can scroll both ways."
  }

  if (end) {
    return "You are at the top. You can only scroll down."
  }

  if (start) {
    return "You are at the bottom. You can only scroll up."
  }

  return "All messages fit in the viewport."
}

/** The card's footer, inside the provider: it says where the reader can scroll. */
@Component({
  selector: "[messageScrollerScrollableFooter]",
  hostDirectives: [{ directive: CardFooter, inputs: ["sx"] }],
  template: `{{ status() }}`,
})
class ScrollStateFooter {
  readonly #scrollable = useMessageScrollerScrollable()
  protected readonly status = computed(() =>
    getScrollStatus(this.#scrollable())
  )
}

@Component({
  selector: "message-scroller-scrollable",
  imports: [
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    MessageAnimated,
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerProvider,
    MessageScrollerViewport,
    ScrollStateFooter,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <div [sx]="styles.div">
        <div kuiCard [sx]="styles.card">
          <div kuiCardHeader [sx]="styles.cardHeader">
            <div kuiCardTitle>Scroll Status</div>
            <div kuiCardDescription>
              Where the reader can go scroll to based on current scroll
              position.
            </div>
          </div>
          <ng-container
            kuiMessageScrollerProvider
            defaultScrollPosition="start"
          >
            <div kuiCardContent [sx]="styles.cardContent">
              <div kuiMessageScroller>
                <div kuiMessageScrollerViewport>
                  <div
                    kuiMessageScrollerContent
                    [sx]="styles.messageScrollerContent"
                  >
                    @for (message of messages; track message.id) {
                      <div
                        kuiMessageAnimated
                        [message]="message"
                        [scrollAnchor]="message.role === 'user'"
                        userVariant="muted"
                        assistantVariant="ghost"
                      ></div>
                    }
                  </div>
                </div>
                <button kuiMessageScrollerButton></button>
              </div>
            </div>
            <div
              messageScrollerScrollableFooter
              [sx]="styles.scrollStateFooterCardFooter"
            ></div>
          </ng-container>
        </div>
        <div [sx]="styles.div2">
          Scroll the transcript to see the footer update.
        </div>
      </div>
    </div>
  `,
})
export default class MessageScrollerScrollable {
  protected readonly messages = messages
  protected readonly styles = styles
  protected readonly page = page
}
