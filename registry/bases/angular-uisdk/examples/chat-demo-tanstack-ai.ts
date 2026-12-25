import { Component, computed, signal } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { toolDefinition } from "@tanstack/ai/client"
import { clientTools, injectChat } from "@tanstack/ai-angular"
import type { UIMessage } from "@tanstack/ai-angular"
import * as z from "zod"
import { fontSize, fontWeight, lineHeight, space } from "../../../core/scales"
import { theme } from "../../../core/tokens"
import { IconPlaceholder } from "../../../icons/angular"
import { createChat, getMessageText } from "../../../lib/tanstack-ai"
import { page } from "../../../styles/page.styles"
import { ReasoningRow } from "../components/chat-demo-tanstack-ai/reasoning-row"
import { ToolRow } from "../components/chat-demo-tanstack-ai/tool-row"
import { Markdown } from "../components/markdown"
import { MESSAGE_ANIMATIONS } from "../components/message-animations"
import { Bubble, BubbleContent } from "../ui/bubble"
import { Button } from "../ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../ui/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "../ui/input-group"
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
import { Trace } from "../ui/trace"

const styles = {
  // Upstream's `[[data-slot=preview]:has(&)>div]:p-0!`: the demo fills its preview, unpadded (the
  // page's own background is already `bg-background`).
  flush: css({ padding: { "*": null, base: "0" } }),
  div: css({
    position: "relative",
    display: "flex",
    width: "100%",
    flexDirection: "column",
    gap: space[4],
  }),
  div2: css({
    display: "flex",
    height: "50rem",
    width: "100%",
    flexDirection: "column",
    gap: space[4],
  }),
  div3: css({
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: space[4],
    padding: space[8],
    paddingBottom: space[4],
  }),
  div4: css({
    display: "flex",
    flexDirection: "column",
    gap: space[1],
  }),
  div5: css({
    fontWeight: fontWeight.medium,
  }),
  div6: css({
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: theme.mutedForeground,
  }),
  div7: css({
    minHeight: space["0"],
    flex: "1 1 0%",
  }),
  empty: css({
    height: { "*": null, base: "100%" },
  }),
  messageScrollerContent: css({
    gap: { "*": null, base: space[6] },
    paddingInline: { "*": null, base: space[8] },
    paddingBlock: { "*": null, base: space["0"] },
  }),
  messageContent: css({
    gap: { "*": null, base: space[3] },
  }),
  div8: css({
    padding: space[8],
    paddingTop: space["0"],
  }),
  form: css({
    width: "100%",
  }),
  inputGroupTextarea: css({
    minHeight: space[14],
  }),
  inputGroupAddon: css({
    paddingTop: { "*": null, base: space[1] },
  }),
  dropdownMenuContent: css({
    width: { "*": null, base: space[44] },
  }),
  inputGroupButton: css({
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
}

// The tool as the server defines it; the client takes the definition for its types.
const runCommand = toolDefinition({
  name: "runCommand",
  description: "Run a shell command in the project.",
  inputSchema: z.object({ command: z.string() }),
  outputSchema: z.object({ stdout: z.string() }),
})

const tools = clientTools(runCommand)

type ChatMessage = UIMessage<typeof tools>

type ChatPart = ChatMessage["parts"][number]

type ToolPart = Extract<ChatPart, { type: "tool-call" }>

type ToolResultPart = Extract<ChatPart, { type: "tool-result" }>

type Step =
  | { kind: "reasoning"; text: string; running: boolean }
  | {
      kind: "tool"
      command?: string | undefined
      result?: string | undefined
      failed: boolean
    }

const chat = createChat<typeof tools>()
  .user("Add a dark mode toggle to the settings page.")
  .sleep(600)
  .assistant(({ writer }) => {
    writer.reasoning(
      "I need to know how themes are set up before I add a toggle. If next-themes is already in the layout, the toggle only has to call setTheme."
    )
    writer.sleep(400)
    writer
      .tool("runCommand", { input: { command: "rg -l ThemeProvider app" } })
      .sleep(800)
      .output({ stdout: "app/layout.tsx" })
    writer.sleep(500)
    writer.text(`next-themes is already set up in \`app/layout.tsx\`, so the toggle only has to call \`setTheme\`.

**Changes**

- Added \`components/mode-toggle.tsx\` with a Light and Dark option.
- Put \`<ModeToggle />\` next to the Appearance heading in \`app/settings/page.tsx\`.

\`\`\`tsx
const { setTheme } = useTheme()
\`\`\`
`)
  })
  .user("Make it follow the system setting by default.")
  .sleep(600)
  .assistant(({ writer }) => {
    writer.reasoning(
      "The default theme lives on the ThemeProvider. I should check what it is set to now."
    )
    writer.sleep(400)
    writer
      .tool("runCommand", {
        input: { command: "rg -n defaultTheme app/layout.tsx" },
      })
      .sleep(800)
      .output({
        stdout: '12:  <ThemeProvider attribute="class" defaultTheme="light">',
      })
    writer.sleep(500)
    writer.text(`It was set to \`light\`. I updated the \`ThemeProvider\` in \`app/layout.tsx\`:

\`\`\`tsx
<ThemeProvider attribute="class" defaultTheme="system" enableSystem>
\`\`\`

New visitors now get the theme from their OS. The toggle also has a **System** option, so anyone who picked Light or Dark can switch back.
`)
  })
  .user("Run the build before I ship it.")
  .sleep(600)
  .assistant(({ writer }) => {
    writer
      .tool("runCommand", { input: { command: "pnpm build" } })
      .sleep(1600)
      .output({
        stdout:
          "▲ Next.js 16.0.0\n\n✓ Compiled successfully in 4.2s\n✓ Linting and checking validity of types\n✓ Generating static pages (12/12)",
      })
    writer.sleep(500)
    writer.text(`The build passes, so it is ready to ship.

- Compiled in **4.2s**.
- No lint or type errors.
- Generated all **12** static pages.
`)
  })

const initialMessages = chat.get(0)
const connection = chat.transport({
  delayMs: 16,
  fallback:
    "This demo only knows the scripted turns. Press reset to start over.",
})

/**
 * An assistant message's steps, each a thinking or a command, as its rows draw them. `streaming`
 * is whether the message is the reply the chat is streaming.
 */
function stepsOf(message: ChatMessage, streaming: boolean): Step[] {
  return message.parts.flatMap((part: ChatPart): Step[] => {
    if (part.type === "thinking")
      // Thinking has no state of its own: it streams while it is the last part.
      return [
        {
          kind: "reasoning" as const,
          text: part.content,
          running: streaming && part === message.parts.at(-1),
        },
      ]
    if (part.type === "tool-call" && part.name === "runCommand")
      return [
        { kind: "tool" as const, ...toolOf(part, resultOf(message, part)) },
      ]
    return []
  })
}

function resultOf(message: ChatMessage, part: ToolPart) {
  return message.parts.find(
    (result): result is ToolResultPart =>
      result.type === "tool-result" && result.toolCallId === part.id
  )
}

function toolOf(part: ToolPart, result?: ToolResultPart) {
  const command = part.input?.command
  if (part.state === "error")
    return { command, result: result?.error ?? "", failed: true }
  if (part.state === "complete")
    return { command, result: part.output?.stdout ?? "", failed: false }
  return { command, result: undefined, failed: false }
}

@Component({
  selector: "chat-demo-tanstack-ai",
  imports: [
    Bubble,
    BubbleContent,
    Button,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    Empty,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupTextarea,
    Markdown,
    Message,
    MessageContent,
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerItem,
    MessageScrollerProvider,
    MessageScrollerViewport,
    ReasoningRow,
    ToolRow,
    Tooltip,
    TooltipContent,
    TooltipTrigger,
    Trace,
    IconPlaceholder,
    SxDirective,
  ],
  template: `
    <div [sx]="[page.example, styles.flush]">
      <ng-container kuiMessageScrollerProvider>
        <div [sx]="styles.div">
          <div [sx]="styles.div2">
            <div [sx]="styles.div3">
              <div [sx]="styles.div4">
                <div [sx]="styles.div5">New Thread</div>
                <div [sx]="styles.div6">Ask the agent to change your code.</div>
              </div>
              <ng-container kuiTooltip>
                <button
                  kuiButton
                  kuiTooltipTrigger
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Reset conversation"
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
            <div [sx]="styles.div7">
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
                    <div kuiEmptyTitle>What should we build?</div>
                    <div kuiEmptyDescription>
                      The agent can read your code, run commands and make
                      changes. Press send to start.
                    </div>
                  </div>
                </div>
              } @else {
                <div kuiMessageScroller>
                  <div kuiMessageScrollerViewport>
                    <div
                      kuiMessageScrollerContent
                      [attr.aria-busy]="busy()"
                      [sx]="styles.messageScrollerContent"
                    >
                      @for (message of messages(); track message.id) {
                        @if (message.role === "user") {
                          <!-- Motion's slide-up variants there, its CSS keyframes here. -->
                          <div
                            kuiMessageScrollerItem
                            [messageId]="message.id"
                            scrollAnchor
                            [sx]="slideUp"
                          >
                            <div kuiMessage align="end">
                              <div kuiMessageContent>
                                <div kuiBubble align="end" variant="muted">
                                  <div kuiBubbleContent>
                                    {{ text(message) }}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        } @else {
                          <div kuiMessageScrollerItem [messageId]="message.id">
                            <div kuiMessage>
                              <div
                                kuiMessageContent
                                [sx]="styles.messageContent"
                              >
                                @if (
                                  stepsOf(message, streaming(message));
                                  as steps
                                ) {
                                  @if (steps.length > 0) {
                                    <div kuiTrace>
                                      @for (step of steps; track $index) {
                                        @if (step.kind === "reasoning") {
                                          <kui-reasoning-row
                                            [text]="step.text"
                                            [running]="step.running"
                                          />
                                        } @else {
                                          <kui-tool-row
                                            [command]="step.command"
                                            [result]="step.result"
                                            [failed]="step.failed"
                                            [streaming]="streaming(message)"
                                          />
                                        }
                                      }
                                    </div>
                                  }
                                }
                                @if (text(message); as reply) {
                                  <kui-markdown [source]="reply" />
                                }
                              </div>
                            </div>
                          </div>
                        }
                      }
                    </div>
                  </div>
                  <button kuiMessageScrollerButton></button>
                </div>
              }
            </div>
            <div [sx]="styles.div8">
              <form #form [sx]="styles.form" (submit)="send($event)">
                <div kuiInputGroup>
                  <textarea
                    kuiInputGroupTextarea
                    placeholder="Ask the agent..."
                    aria-label="Message"
                    [sx]="styles.inputGroupTextarea"
                    [value]="draftText()"
                    (input)="draft.set($any($event.target).value)"
                    (keydown)="keydown($event, form)"
                  ></textarea>
                  <div
                    kuiInputGroupAddon
                    align="block-end"
                    [sx]="styles.inputGroupAddon"
                  >
                    <ng-container kuiDropdownMenu>
                      <button
                        kuiInputGroupButton
                        kuiDropdownMenuTrigger
                        aria-label="Add context"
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
                    <button
                      kuiInputGroupButton
                      type="submit"
                      variant="default"
                      size="icon-sm"
                      [disabled]="!canSend()"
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
                      <span [sx]="styles.span">Send</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </ng-container>
    </div>
  `,
})
export default class ChatDemoTanstackAi {
  protected readonly chat = injectChat({
    initialMessages,
    connection,
    threadId: "chat-demo",
    tools,
  })
  protected readonly messages = computed(() => this.chat.messages())
  protected readonly status = computed(() => this.chat.status())
  protected readonly busy = computed(
    () => this.status() === "submitted" || this.status() === "streaming"
  )
  protected readonly nextMessage = computed(() => chat.next(this.messages()))
  /** What the person typed, or `null` while the field shows the next scripted message. */
  protected readonly draft = signal<string | null>(null)
  protected readonly draftText = computed(() => {
    const next = this.nextMessage()
    return this.draft() ?? (next ? getMessageText(next) : "")
  })
  protected readonly canSend = computed(
    () => this.draftText().trim().length > 0 && !this.busy()
  )
  protected readonly slideUp = MESSAGE_ANIMATIONS["slide-up"].sx
  protected readonly text = getMessageText
  protected readonly stepsOf = stepsOf
  protected readonly styles = styles
  protected readonly page = page

  /** Whether a command row belongs to the reply that is streaming. */
  protected streaming(message: ChatMessage) {
    return this.busy() && message === this.messages().at(-1)
  }

  protected reset() {
    this.chat.setMessages(initialMessages)
    this.draft.set(null)
  }

  protected send(event: Event) {
    event.preventDefault()
    if (!this.canSend()) return
    const next = this.nextMessage()
    if (this.draft() === null && next) void this.chat.append(next)
    else void this.chat.sendMessage(this.draftText().trim())
    this.draft.set(null)
  }

  protected keydown(event: KeyboardEvent, form: HTMLFormElement) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      form.requestSubmit()
    }
  }
}
