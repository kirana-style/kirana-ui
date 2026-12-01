import { Component, effect, input, signal } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css, select } from "@kirana-style/core"
import { cardCtx } from "../../../core/context"
import {
  containerSize,
  fontSize,
  lineHeight,
  space,
  spacing,
} from "../../../core/scales"
import { theme } from "../../../core/tokens"
import { page } from "../../../styles/page.styles"
import { Bubble, BubbleContent } from "../ui/bubble"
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
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScroller,
} from "../ui/message-scroller"
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs"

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
  flex1OverflowHiddenP0: css({
    flex: 1,
    overflow: "hidden",
    padding: { "*": null, base: "0" },
  }),
  flexItemsCenterJustifyCe: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderTopWidth: "1px",
    borderTopColor: theme.border,
    // Upstream's `[.border-t]:pt-(--card-spacing)`.
    paddingTop: cardCtx.spacing,
  }),
  full: css({ width: "100%" }),
  mxAutoMaxWSmPx05TextCent: css({
    marginInline: "auto",
    maxWidth: containerSize.sm,
    paddingInline: { "*": null, base: spacing(0.5) },
    textAlign: "center",
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: theme.mutedForeground,
  }),
  pCardSpacing: css({
    paddingInline: { "*": null, base: cardCtx.spacing },
    paddingBlock: { "*": null, base: cardCtx.spacing },
  }),
  spaceY2: css({
    [select.child(":not(:last-child)")]: { marginBottom: space[2] },
  }),
  whitespacePreWrap: css({ whiteSpace: "pre-wrap" }),
}

const messages = [
  {
    id: "open-1",
    role: "user",
    text: "This is the first message the user sent in the conversation.",
  },
  {
    id: "open-2",
    role: "assistant",
    text: "Workspace creation rose 8%, but first invite completion only rose 2%.",
  },
  {
    id: "open-3",
    role: "user",
    text: "This is the last message the user sent in the conversation.",
  },
  {
    id: "open-4",
    role: "assistant",
    text: "Start with the invite step. Teams are creating workspaces but waiting to add collaborators.\n\nRecommended follow-up:\n\n1. Compare invite drop-off by account size.\n2. Check whether users who skip invites still return within 24 hours.\n3. Review the empty-state copy on the first project screen.\n4. Segment activation by template, since template users may not need invites right away.\n\nIf that pattern holds, the next experiment should make collaboration useful earlier instead of prompting for invites harder.",
  },
] satisfies Array<{
  id: string
  role: "user" | "assistant"
  text: string
}>

const positions = [
  { value: "start", label: "start" },
  { value: "end", label: "end" },
  { value: "last-anchor", label: "last-anchor" },
] satisfies Array<{
  value: "start" | "end" | "last-anchor"
  label: string
}>

type Position = "start" | "end" | "last-anchor"

function paragraphsOf(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

/**
 * The scroller's content, on the `kuiMessageScroller` it is written on: it moves to the chosen
 * position with the scroller's hook each time one is chosen.
 */
@Component({
  selector: "[messageScrollerOpeningPosition]",
  imports: [
    Bubble,
    BubbleContent,
    Message,
    MessageContent,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerItem,
    MessageScrollerViewport,
    SxDirective,
  ],
  template: `
    <div kuiMessageScrollerViewport>
      <div kuiMessageScrollerContent [sx]="styles.pCardSpacing">
        @for (message of messages; track message.id) {
          <div
            kuiMessageScrollerItem
            [messageId]="message.id"
            [scrollAnchor]="message.role === 'user'"
          >
            <div kuiMessage [align]="message.role === 'user' ? 'end' : 'start'">
              <div kuiMessageContent>
                <div
                  kuiBubble
                  [variant]="message.role === 'user' ? 'muted' : 'ghost'"
                >
                  <div kuiBubbleContent [sx]="styles.spaceY2">
                    @for (paragraph of paragraphs(message.text); track $index) {
                      <p [sx]="styles.whitespacePreWrap">{{ paragraph }}</p>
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
  `,
})
class OpeningPositionScroller {
  readonly position = input.required<Position>()
  readonly positionKey = input.required<number>()
  protected readonly messages = messages
  protected readonly paragraphs = paragraphsOf
  protected readonly styles = styles

  constructor() {
    const { scrollToEnd, scrollToMessage, scrollToStart } = useMessageScroller()
    effect((onCleanup) => {
      const position = this.position()
      this.positionKey()
      const frame = requestAnimationFrame(() => {
        if (position === "start") {
          scrollToStart({ behavior: "auto" })
          return
        }

        if (position === "end") {
          scrollToEnd({ behavior: "auto" })
          return
        }

        scrollToMessage("open-3", {
          align: "start",
          behavior: "auto",
          scrollMargin: 64,
        })
      })
      onCleanup(() => cancelAnimationFrame(frame))
    })
  }
}

@Component({
  selector: "message-scroller-opening-position",
  imports: [
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
    MessageScroller,
    MessageScrollerProvider,
    OpeningPositionScroller,
    Tabs,
    TabsList,
    TabsTrigger,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <div [sx]="styles.relativeFlexFlexColGap4">
        <div kuiCard [sx]="styles.mxAutoH140WFullMaxWSmGap">
          <div kuiCardHeader [sx]="styles.gap1BorderB">
            <div kuiCardTitle>Opening Position</div>
            <div kuiCardDescription>Choose where a saved transcript opens.</div>
          </div>
          <div kuiCardContent [sx]="styles.flex1OverflowHiddenP0">
            <ng-container kuiMessageScrollerProvider>
              <div
                kuiMessageScroller
                messageScrollerOpeningPosition
                [position]="position()"
                [positionKey]="positionKey()"
              ></div>
            </ng-container>
          </div>
          <div kuiCardFooter [sx]="styles.flexItemsCenterJustifyCe">
            <div
              kuiTabs
              [value]="position()"
              (valueChange)="choose($event)"
              [sx]="styles.full"
            >
              <div kuiTabsList [sx]="styles.full">
                @for (option of positions; track option.value) {
                  <button kuiTabsTrigger [value]="option.value">
                    {{ option.label }}
                  </button>
                }
              </div>
            </div>
          </div>
        </div>
        <div [sx]="styles.mxAutoMaxWSmPx05TextCent">
          Toggle the defaultScrollPosition to see where the transcript starts
          when you open the thread
        </div>
      </div>
    </div>
  `,
})
export default class MessageScrollerOpeningPosition {
  protected readonly positionKey = signal(0)
  protected readonly position = signal<Position>("last-anchor")
  protected readonly positions = positions
  protected readonly styles = styles
  protected readonly page = page

  protected choose(value: unknown) {
    if (value === "start" || value === "end" || value === "last-anchor") {
      this.position.set(value)
      this.positionKey.update((key) => key + 1)
    }
  }
}
