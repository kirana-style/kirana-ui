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
import { createChat, getMessageText } from "../../../lib/tanstack-ai"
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from "../ui/input-group"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "../ui/message-scroller"
import { Slider } from "../ui/slider"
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
  cardFooter: css({
    flexDirection: { "*": null, base: "column" },
    gap: { "*": null, base: space[2] },
  }),
  form: css({
    width: "100%",
  }),
  div2: css({
    height: space[14],
    width: "100%",
    paddingInline: space[3],
    paddingBlock: space["2.5"],
  }),
  span: css({
    WebkitLineClamp: "2",
    WebkitBoxOrient: "vertical",
    display: "-webkit-box",
    overflow: "hidden",
    opacity: { base: "60%", '[data-status="ready"]': "100%" },
  }),
  span2: css({
    color: theme.mutedForeground,
  }),
  inputGroupAddon: css({
    paddingTop: { "*": null, base: space[1] },
  }),
  dropdownMenuContent: css({
    width: { "*": null, base: space[44] },
  }),
  div3: css({
    display: "flex",
    width: space[28],
    alignItems: "center",
    gap: space[2],
  }),
  span3: css({
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: theme.mutedForeground,
    fontVariantNumeric: "tabular-nums",
  }),
  inputGroupButton: css({
    marginLeft: { "*": null, base: "auto" },
  }),
  span4: css({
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
  div4: css({
    paddingInline: space["0.5"],
    textAlign: "center",
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: theme.mutedForeground,
  }),
}

const DEFAULT_PEEK = 64

const chat = createChat()
  .user(
    "I'm building a chat for our app and the scroll behavior is driving me nuts. Every time the AI streams a reply, the whole thread jumps around."
  )
  .sleep(1000)
  .assistant(
    "That's the classic streaming scroll problem. Wrap your message list in `MessageScroller` and turn on `autoScroll` — the viewport pins to the bottom as tokens arrive, so users always see the latest text land in place.\n\nThe important part: it only auto-scrolls while the reader is already at the bottom. The moment they scroll up to read something earlier, auto-scroll backs off and their position is preserved. You get smooth streaming without fighting the user's intent."
  )
  .user(
    "Okay, but when someone sends a new message the view still feels jarring — like the whole conversation reloads from the top."
  )
  .sleep(1000)
  .assistant(
    "MessageScrollerItem fixes that with turn anchoring. Set `scrollAnchor` on the turn that should settle near the top instead of blindly snapping to the document bottom.\n\nIt also leaves a small peek of the previous exchange visible above the anchor, so context isn't lost. The reply starts in view without that disorienting jump you get from a plain overflow container."
  )
  .user(
    "And if they've scrolled up to re-read an older answer? I don't want to yank them back down."
  )
  .sleep(1000)
  .assistant(
    "You won't. Auto-scroll only runs when the viewport is already pinned to the bottom, so scrolling up is a deliberate opt-out — their place in the thread stays put even as new tokens keep arriving below.\n\nWhen there is content they haven't seen yet, `MessageScrollerButton` appears at the bottom of the viewport. One tap jumps them back to the newest message and re-engages auto-scroll. Same pattern as Slack or iMessage: quiet when you're caught up, helpful when you're not."
  )
  .user("Last one — does this work with assistive tech?")
  .sleep(1000)
  .assistant(
    '`MessageScrollerContent` sets `role="log"` and `aria-relevant="additions"` by default, so screen readers announce new messages as they stream in.\n\nThe scroll button is a real `<button>` with an sr-only label, and it\'s removed from the tab order when you\'re already at the bottom — no ghost focus stops.'
  )
const initialMessages = chat.get(2)
const connection = chat.transport({ delayMs: 35 })

@Component({
  selector: "message-scroller-previous-context-tanstack-ai",
  imports: [
    Button,
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    MessageAnimated,
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerProvider,
    MessageScrollerViewport,
    Slider,
    Tooltip,
    TooltipContent,
    TooltipTrigger,
    IconPlaceholder,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      @for (key of [demoKey()]; track key) {
        <ng-container
          kuiMessageScrollerProvider
          [scrollMargin]="24"
          [scrollPreviousItemPeek]="peek()"
        >
          <div [sx]="styles.div">
            <div kuiCard [sx]="styles.card">
              <div kuiCardHeader [sx]="styles.cardHeader">
                <div kuiCardTitle>Keeping Context Visible</div>
                <div kuiCardDescription>
                  New turns keep part of the previous reply in view.
                </div>
                <div kuiCardAction>
                  <ng-container kuiTooltip>
                    <button
                      kuiButton
                      kuiTooltipTrigger
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Reset context example"
                      [disabled]="busy()"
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
                          [scrollAnchor]="message.role === 'user'"
                        ></div>
                      }
                    </div>
                  </div>
                  <button kuiMessageScrollerButton></button>
                </div>
              </div>
              <div kuiCardFooter [sx]="styles.cardFooter">
                <form [sx]="styles.form" (submit)="send($event)">
                  <div kuiInputGroup>
                    <div [sx]="styles.div2">
                      <span [sx]="styles.span" [attr.data-status]="status()">
                        @if (nextMessage(); as next) {
                          {{ text(next) }}
                        } @else {
                          <span [sx]="styles.span2">
                            No messages queued. Reset the context.
                          </span>
                        }
                      </span>
                    </div>
                    <div
                      kuiInputGroupAddon
                      align="block-end"
                      [sx]="styles.inputGroupAddon"
                    >
                      <ng-container kuiDropdownMenu>
                        <button
                          kuiInputGroupButton
                          kuiDropdownMenuTrigger
                          aria-label="Add files"
                          type="button"
                          size="icon-sm"
                          variant="outline"
                        >
                          <svg
                            iconPlaceholder
                            lucide="PlusIcon"
                            tabler="IconPlus"
                            hugeicons="PlusSignIcon"
                            phosphor="PlusIcon"
                            remixicon="RiAddLine"
                          ></svg>
                        </button>
                        <div
                          kuiDropdownMenuContent
                          align="start"
                          side="top"
                          [sx]="styles.dropdownMenuContent"
                        >
                          <div kuiDropdownMenuItem>
                            <svg
                              iconPlaceholder
                              lucide="PaperclipIcon"
                              tabler="IconPaperclip"
                              hugeicons="AttachmentIcon"
                              phosphor="PaperclipIcon"
                              remixicon="RiAttachmentLine"
                            ></svg>
                            Add Photos & Files
                          </div>
                          <div kuiDropdownMenuSeparator></div>
                          <div kuiDropdownMenuItem>
                            <svg
                              iconPlaceholder
                              lucide="ImageIcon"
                              tabler="IconPhoto"
                              hugeicons="ImageIcon"
                              phosphor="ImageIcon"
                              remixicon="RiImageLine"
                            ></svg>
                            Create Image
                          </div>
                          <div kuiDropdownMenuItem>
                            <svg
                              iconPlaceholder
                              lucide="TelescopeIcon"
                              tabler="IconTelescope"
                              hugeicons="Telescope01Icon"
                              phosphor="BinocularsIcon"
                              remixicon="RiSearchEyeLine"
                            ></svg>
                            Deep Research
                          </div>
                          <div kuiDropdownMenuItem>
                            <svg
                              iconPlaceholder
                              lucide="GlobeIcon"
                              tabler="IconGlobe"
                              hugeicons="Globe02Icon"
                              phosphor="GlobeIcon"
                              remixicon="RiGlobeLine"
                            ></svg>
                            Web Search
                          </div>
                        </div>
                      </ng-container>
                      <div [sx]="styles.div3">
                        <span [sx]="styles.span3">{{ peek() }}px</span>
                        <div
                          kuiSlider
                          aria-label="Previous context peek"
                          [value]="[peek()]"
                          [min]="64"
                          [max]="128"
                          [step]="1"
                          [disabled]="busy()"
                          (valueChange)="peek.set($event[0] ?? DEFAULT_PEEK)"
                        ></div>
                      </div>
                      <button
                        kuiInputGroupButton
                        type="submit"
                        variant="default"
                        size="icon-sm"
                        [disabled]="!nextMessage() || busy()"
                        [sx]="styles.inputGroupButton"
                      >
                        <svg
                          iconPlaceholder
                          lucide="ArrowUpIcon"
                          tabler="IconArrowUp"
                          hugeicons="ArrowUp02Icon"
                          phosphor="ArrowUpIcon"
                          remixicon="RiArrowUpLine"
                        ></svg>
                        <span [sx]="styles.span4">Send</span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
            <div [sx]="styles.div4">
              Adjust the slider and send. Observe the previous message peak
            </div>
          </div>
        </ng-container>
      }
    </div>
  `,
})
export default class MessageScrollerPreviousContextTanstackAi {
  protected readonly demoKey = signal(0)
  protected readonly peek = signal(DEFAULT_PEEK)
  protected readonly DEFAULT_PEEK = DEFAULT_PEEK
  protected readonly chat = injectChat({
    initialMessages,
    connection,
    threadId: "message-scroller-previous-context",
  })
  protected readonly messages = computed(() => this.chat.messages())
  protected readonly status = computed(() => this.chat.status())
  protected readonly nextMessage = computed(() => chat.next(this.messages()))
  protected readonly busy = computed(
    () => this.status() === "submitted" || this.status() === "streaming"
  )
  protected readonly text = getMessageText
  protected readonly styles = styles
  protected readonly page = page

  protected reset() {
    this.chat.setMessages(initialMessages)
    this.peek.set(DEFAULT_PEEK)
    this.demoKey.update((key) => key + 1)
  }

  protected send(event: Event) {
    event.preventDefault()
    const next = this.nextMessage()
    if (!next || this.busy()) return
    void this.chat.append(next)
  }
}
