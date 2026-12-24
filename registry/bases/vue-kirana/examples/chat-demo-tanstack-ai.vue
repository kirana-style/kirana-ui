<script setup lang="ts">
import { toolDefinition } from "@tanstack/ai/client"
import { clientTools, useChat } from "@tanstack/ai-vue"
import type { UIMessage } from "@tanstack/ai-vue"
import * as z from "zod"
import { css } from "@kirana-style/core"
import { computed, ref } from "vue"

import IconPlaceholder from "../../../icons/IconPlaceholder.vue"
import { createChat, getMessageText } from "../../../lib/tanstack-ai"
import { theme } from "../../../core/tokens"
import { fontSize, fontWeight, lineHeight, space } from "../../../core/scales"
import { page } from "../../../styles/page.styles"
import ReasoningRow from "../components/chat-demo/ReasoningRow.vue"
import ToolRow from "../components/chat-demo/ToolRow.vue"
import Markdown from "../components/markdown/Markdown.vue"
import { MESSAGE_ANIMATIONS } from "../components/message-animated"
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

const { messages, append, sendMessage, setMessages, status } = useChat({
  initialMessages,
  connection,
  threadId: "chat-demo",
  tools,
})
const draft = ref<string | null>(null)
const form = ref<HTMLFormElement | null>(null)
const nextMessage = computed(() => chat.next(messages.value))
const busy = computed(
  () => status.value === "submitted" || status.value === "streaming"
)
const text = computed(
  () =>
    draft.value ?? (nextMessage.value ? getMessageText(nextMessage.value) : "")
)
const canSend = computed(() => text.value.trim().length > 0 && !busy.value)

function reset() {
  setMessages(initialMessages)
  draft.value = null
}

function onSubmit(event: Event) {
  event.preventDefault()
  if (!canSend.value) return
  if (draft.value === null && nextMessage.value) {
    void append(nextMessage.value)
  } else {
    void sendMessage(text.value.trim())
  }
  draft.value = null
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault()
    form.value?.requestSubmit()
  }
}

type Step =
  | { kind: "reasoning"; text: string; running: boolean }
  | {
      kind: "tool"
      command?: string | undefined
      result?: string | undefined
      failed: boolean
    }

/** An assistant message's steps, each a reasoning or a command, as its rows draw them. */
function stepsOf(message: ChatMessage): Step[] {
  return message.parts.flatMap((part: ChatPart): Step[] => {
    if (part.type === "thinking")
      // Thinking has no state of its own: it streams while it is the last part.
      return [
        {
          kind: "reasoning" as const,
          text: part.content,
          running:
            busy.value &&
            message === messages.value.at(-1) &&
            part === message.parts.at(-1),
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
</script>

<template>
  <div :sx="[page.example, styles.flush]">
    <MessageScrollerProvider>
      <div :sx="styles.div">
        <div :sx="styles.div2">
          <div :sx="styles.div3">
            <div :sx="styles.div4">
              <div :sx="styles.div5">New Thread</div>
              <div :sx="styles.div6">Ask the agent to change your code.</div>
            </div>
            <Tooltip>
              <TooltipTrigger as-child>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Reset conversation"
                  :disabled="busy"
                  @click="reset"
                >
                  <IconPlaceholder
                    lucide="RotateCwIcon"
                    tabler="IconRotateClockwise2"
                    hugeicons="Rotate01Icon"
                    phosphor="ArrowClockwiseIcon"
                    remixicon="RiRefreshLine"
                  />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Reset</p>
              </TooltipContent>
            </Tooltip>
          </div>
          <div :sx="styles.div7">
            <Empty v-if="messages.length === 0" :sx="styles.empty">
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
                  The agent can read your code, run commands and make changes.
                  Press send to start.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
            <MessageScroller v-else>
              <MessageScrollerViewport>
                <MessageScrollerContent
                  :aria-busy="busy"
                  :sx="styles.messageScrollerContent"
                >
                  <template v-for="message in messages" :key="message.id">
                    <!-- Motion's `slide-up` variants there, its CSS keyframes here. -->
                    <MessageScrollerItem
                      v-if="message.role === 'user'"
                      :message-id="message.id"
                      scroll-anchor
                      :sx="MESSAGE_ANIMATIONS['slide-up'].sx"
                    >
                      <Message align="end">
                        <MessageContent>
                          <Bubble align="end" variant="muted">
                            <BubbleContent>{{
                              getMessageText(message)
                            }}</BubbleContent>
                          </Bubble>
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                    <MessageScrollerItem v-else :message-id="message.id">
                      <Message>
                        <MessageContent :sx="styles.messageContent">
                          <Trace v-if="stepsOf(message).length > 0">
                            <template
                              v-for="(step, index) in stepsOf(message)"
                              :key="index"
                            >
                              <ReasoningRow
                                v-if="step.kind === 'reasoning'"
                                :text="step.text"
                                :running="step.running"
                              />
                              <ToolRow
                                v-else
                                :command="step.command"
                                :result="step.result"
                                :failed="step.failed"
                                :streaming="busy && message === messages.at(-1)"
                              />
                            </template>
                          </Trace>
                          <Markdown
                            v-if="getMessageText(message)"
                            :source="getMessageText(message)"
                          />
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                  </template>
                </MessageScrollerContent>
              </MessageScrollerViewport>
              <MessageScrollerButton />
            </MessageScroller>
          </div>
          <div :sx="styles.div8">
            <form ref="form" :sx="styles.form" @submit="onSubmit">
              <InputGroup>
                <InputGroupTextarea
                  :model-value="text"
                  placeholder="Ask the agent..."
                  aria-label="Message"
                  :sx="styles.inputGroupTextarea"
                  @update:model-value="(value: string) => (draft = value)"
                  @keydown="onKeydown"
                />
                <InputGroupAddon align="block-end" :sx="styles.inputGroupAddon">
                  <DropdownMenu>
                    <DropdownMenuTrigger as-child>
                      <InputGroupButton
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
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="start"
                      side="top"
                      :sx="styles.dropdownMenuContent"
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
                    :disabled="!canSend"
                    :sx="styles.inputGroupButton"
                  >
                    <IconPlaceholder
                      lucide="ArrowUpIcon"
                      tabler="IconArrowUp"
                      hugeicons="ArrowUp02Icon"
                      phosphor="ArrowUpIcon"
                      remixicon="RiArrowUpLine"
                    />
                    <span :sx="styles.span">Send</span>
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </form>
          </div>
        </div>
      </div>
    </MessageScrollerProvider>
  </div>
</template>
