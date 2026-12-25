import { IconPlaceholder } from "../ui/icon-placeholder"
import { For, Show, createMemo, createSignal } from "solid-js"
import { toolDefinition } from "@tanstack/ai"
import { clientTools } from "@tanstack/ai-client"
import type { UIMessage } from "@tanstack/ai-client"
import { z } from "zod"
import { useChat } from "../../../lib/solid2/tanstack-chat"

import { createChat, getMessageText } from "../../../lib/tanstack-ai"
import { MESSAGE_ANIMATIONS } from "../components/message-animations"
import { Markdown } from "../components/markdown/markdown"
import { Bubble, BubbleContent } from "../ui/bubble"
import { Button } from "../ui/button"
import { CodeBlock, CodeBlockContent } from "../ui/code-block"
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
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "../ui/trace"
import { css, keyframes, props as styleProps } from "@kirana-style/core"
import { theme } from "../../../core/tokens"
import { fontSize, fontWeight, lineHeight, space } from "../../../core/scales"
import { page } from "../../../styles/page.styles"

// Tailwind's `spin`.
const spin = keyframes({ to: { transform: "rotate(360deg)" } })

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
  reasoningRowIconPlaceholder: css({
    animationDuration: "1s",
    animationIterationCount: "infinite",
    animationName: spin,
    animationTimingFunction: "linear",
  }),
  reasoningRowTraceCollapsibleContent: css({
    whiteSpace: { "*": null, base: "pre-wrap" },
  }),
  toolRowCodeBlockContent: css({
    maxHeight: { "*": null, base: space[64] },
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

export default function ChatDemoTanstackAi() {
  const { messages, append, sendMessage, setMessages, status } = useChat({
    initialMessages,
    connection,
    threadId: "chat-demo",
    tools,
  })
  const [draft, setDraft] = createSignal<string | null>(null)
  let form: HTMLFormElement | undefined
  const nextMessage = createMemo(() => chat.next(messages()))
  const busy = createMemo(
    () => status() === "submitted" || status() === "streaming"
  )
  const text = () => {
    const next = nextMessage()
    return draft() ?? (next ? getMessageText(next) : "")
  }
  const canSend = () => text().trim().length > 0 && !busy()

  function onSubmit(event: SubmitEvent) {
    event.preventDefault()
    if (!canSend()) return
    const next = nextMessage()
    if (draft() === null && next) {
      void append(next)
    } else {
      void sendMessage(text().trim())
    }
    setDraft(null)
  }

  return (
    <div sx={[page.example, styles.flush]}>
      <MessageScrollerProvider>
        <div sx={styles.div}>
          <div sx={styles.div2}>
            <div sx={styles.div3}>
              <div sx={styles.div4}>
                <div sx={styles.div5}>New Thread</div>
                <div sx={styles.div6}>Ask the agent to change your code.</div>
              </div>
              <Tooltip>
                <TooltipTrigger
                  asChild={(props) => (
                    <Button
                      {...props()}
                      variant="outline"
                      size="icon"
                      aria-label="Reset conversation"
                      onClick={() => {
                        setMessages(initialMessages)
                        setDraft(null)
                      }}
                      disabled={busy()}
                    >
                      <IconPlaceholder
                        lucide="RotateCwIcon"
                        tabler="IconRotateClockwise2"
                        hugeicons="Rotate01Icon"
                        phosphor="ArrowClockwiseIcon"
                        remixicon="RiRefreshLine"
                      />
                    </Button>
                  )}
                />
                <TooltipContent>
                  <p>Reset</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <div sx={styles.div7}>
              <Show
                when={messages().length > 0}
                fallback={
                  <Empty sx={styles.empty}>
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <IconPlaceholder
                          lucide="MessageCircleDashedIcon"
                          tabler="IconMessageCircle"
                          hugeicons="BubbleChatIcon"
                          phosphor="ChatCircleDotsIcon"
                          remixicon="RiChat3Line"
                        />
                      </EmptyMedia>
                      <EmptyTitle>What should we build?</EmptyTitle>
                      <EmptyDescription>
                        The agent can read your code, run commands and make
                        changes. Press send to start.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                }
              >
                <MessageScroller>
                  <MessageScrollerViewport>
                    <MessageScrollerContent
                      aria-busy={busy()}
                      sx={styles.messageScrollerContent}
                    >
                      <For each={messages()} keyed={(message) => message.id}>
                        {(message) => (
                          <Show
                            when={message().role === "user"}
                            fallback={
                              <AssistantMessage
                                message={message()}
                                streaming={
                                  busy() &&
                                  message().id === messages().at(-1)?.id
                                }
                              />
                            }
                          >
                            <MessageScrollerItem
                              messageId={message().id}
                              scrollAnchor
                              // Motion's `slide-up` variants there, its CSS keyframes here.
                              sx={MESSAGE_ANIMATIONS["slide-up"].sx}
                            >
                              <Message align="end">
                                <MessageContent>
                                  <Bubble align="end" variant="muted">
                                    <BubbleContent>
                                      {getMessageText(message())}
                                    </BubbleContent>
                                  </Bubble>
                                </MessageContent>
                              </Message>
                            </MessageScrollerItem>
                          </Show>
                        )}
                      </For>
                    </MessageScrollerContent>
                  </MessageScrollerViewport>
                  <MessageScrollerButton />
                </MessageScroller>
              </Show>
            </div>
            <div sx={styles.div8}>
              <form
                ref={(element) => {
                  form = element
                }}
                onSubmit={onSubmit}
                sx={styles.form}
              >
                <InputGroup>
                  <InputGroupTextarea
                    value={text()}
                    onInput={(
                      event: InputEvent & { currentTarget: HTMLTextAreaElement }
                    ) => setDraft(event.currentTarget.value)}
                    placeholder="Ask the agent..."
                    aria-label="Message"
                    sx={styles.inputGroupTextarea}
                    onKeyDown={(event: KeyboardEvent) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault()
                        form?.requestSubmit()
                      }
                    }}
                  />
                  <InputGroupAddon
                    align="block-end"
                    sx={styles.inputGroupAddon}
                  >
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        asChild={(props) => (
                          <InputGroupButton
                            {...props()}
                            aria-label="Add context"
                            type="button"
                            size="icon-sm"
                            variant="outline"
                          >
                            <IconPlaceholder
                              lucide="PlusIcon"
                              tabler="IconPlus"
                              hugeicons="PlusSignIcon"
                              phosphor="PlusIcon"
                              remixicon="RiAddLine"
                            />
                          </InputGroupButton>
                        )}
                      />
                      <DropdownMenuContent
                        align="start"
                        side="top"
                        sx={styles.dropdownMenuContent}
                      >
                        <DropdownMenuItem>
                          <IconPlaceholder
                            lucide="PaperclipIcon"
                            tabler="IconPaperclip"
                            hugeicons="AttachmentIcon"
                            phosphor="PaperclipIcon"
                            remixicon="RiAttachmentLine"
                          />
                          Add Photos & Files
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                          <IconPlaceholder
                            lucide="TelescopeIcon"
                            tabler="IconTelescope"
                            hugeicons="Telescope01Icon"
                            phosphor="BinocularsIcon"
                            remixicon="RiSearchEyeLine"
                          />
                          Deep Research
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <IconPlaceholder
                            lucide="GlobeIcon"
                            tabler="IconGlobe"
                            hugeicons="Globe02Icon"
                            phosphor="GlobeIcon"
                            remixicon="RiGlobeLine"
                          />
                          Web Search
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <InputGroupButton
                      type="submit"
                      variant="default"
                      size="icon-sm"
                      disabled={!canSend()}
                      sx={styles.inputGroupButton}
                    >
                      <IconPlaceholder
                        lucide="ArrowUpIcon"
                        tabler="IconArrowUp"
                        hugeicons="ArrowUp02Icon"
                        phosphor="ArrowUpIcon"
                        remixicon="RiArrowUpLine"
                      />
                      <span sx={styles.span}>Send</span>
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
              </form>
            </div>
          </div>
        </div>
      </MessageScrollerProvider>
    </div>
  )
}

/** A reply: its reasoning and commands as a trace, then its text as Markdown. */
function AssistantMessage(props: { message: ChatMessage; streaming: boolean }) {
  const steps = () =>
    props.message.parts.filter(
      (part) =>
        part.type === "thinking" ||
        (part.type === "tool-call" && part.name === "runCommand")
    )
  const reply = () => getMessageText(props.message)

  return (
    <MessageScrollerItem messageId={props.message.id}>
      <Message>
        <MessageContent sx={styles.messageContent}>
          <Show when={steps().length > 0}>
            <Trace>
              <For each={steps()} keyed={false}>
                {(part) => (
                  <StepRow
                    part={part()}
                    result={props.message.parts.find(
                      (result): result is ToolResultPart => {
                        const step = part()
                        return (
                          result.type === "tool-result" &&
                          step.type === "tool-call" &&
                          result.toolCallId === step.id
                        )
                      }
                    )}
                    streaming={props.streaming}
                    last={part() === props.message.parts.at(-1)}
                  />
                )}
              </For>
            </Trace>
          </Show>
          <Show when={reply()}>
            {(source) => <Markdown source={source()} />}
          </Show>
        </MessageContent>
      </Message>
    </MessageScrollerItem>
  )
}

function StepRow(props: {
  part: ChatPart
  result?: ToolResultPart | undefined
  streaming: boolean
  last: boolean
}) {
  const thinking = () =>
    props.part.type === "thinking" ? props.part : undefined
  const tool = () =>
    props.part.type === "tool-call" && props.part.name === "runCommand"
      ? props.part
      : undefined
  return (
    <>
      <Show when={thinking()}>
        {(part) => (
          // Thinking has no state of its own: it streams while it is the last part.
          <ReasoningRow
            text={part().content}
            running={props.streaming && props.last}
          />
        )}
      </Show>
      <Show when={tool()}>
        {(part) => (
          <ToolRow
            part={part()}
            result={props.result}
            streaming={props.streaming}
          />
        )}
      </Show>
    </>
  )
}

function ReasoningRow(props: { text: string; running: boolean }) {
  // Open while it runs, until the reader opens or closes it.
  const [open, setOpen] = createSignal<boolean>()

  return (
    <TraceCollapsible
      open={open() ?? props.running}
      onOpenChange={(details: { open: boolean }) => setOpen(details.open)}
    >
      <TraceCollapsibleTrigger>
        <TraceLine status={props.running ? "running" : undefined}>
          <TraceIcon>
            {props.running ? (
              <IconPlaceholder
                lucide="LoaderCircleIcon"
                tabler="IconLoader2"
                hugeicons="Loading03Icon"
                phosphor="CircleNotchIcon"
                remixicon="RiLoader4Line"
                {...styleProps(styles.reasoningRowIconPlaceholder)}
              />
            ) : (
              <IconPlaceholder
                lucide="CircleCheckIcon"
                tabler="IconCircleCheckFilled"
                hugeicons="CheckmarkCircle01Icon"
                phosphor="CheckCircleIcon"
                remixicon="RiCheckboxCircleFill"
              />
            )}
          </TraceIcon>
          <TraceTitle>{props.running ? "Thinking" : "Thought"}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent sx={styles.reasoningRowTraceCollapsibleContent}>
        {props.text}
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

function ToolRow(props: {
  part: ToolPart
  result?: ToolResultPart | undefined
  streaming: boolean
}) {
  const command = () => props.part.input?.command
  const done = () =>
    props.part.state === "complete" || props.part.state === "error"
  const failed = () => props.part.state === "error"
  const output = () =>
    failed() ? props.result?.error : props.part.output?.stdout

  return (
    <Show
      when={done()}
      fallback={
        <TraceLine status={props.streaming ? "running" : "error"}>
          <TraceIcon>
            <IconPlaceholder
              lucide="CommandIcon"
              tabler="IconCommand"
              hugeicons="CommandIcon"
              phosphor="CommandIcon"
              remixicon="RiCommandLine"
            />
          </TraceIcon>
          <TraceTitle>
            {props.streaming ? "Running" : "Failed to run"} {command()}
          </TraceTitle>
        </TraceLine>
      }
    >
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine status={failed() ? "error" : undefined}>
            <TraceIcon>
              <IconPlaceholder
                lucide="CommandIcon"
                tabler="IconCommand"
                hugeicons="CommandIcon"
                phosphor="CommandIcon"
                remixicon="RiCommandLine"
              />
            </TraceIcon>
            <TraceTitle>
              {failed() ? "Failed to run" : "Ran"} {command()}
            </TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <CodeBlock size="sm">
            <CodeBlockContent wrap sx={styles.toolRowCodeBlockContent}>
              {output()}
            </CodeBlockContent>
          </CodeBlock>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Show>
  )
}
