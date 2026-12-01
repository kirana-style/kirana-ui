import { For, Show, createMemo, createSignal } from "solid-js"
import { useChat } from "../../../lib/solid2/tanstack-chat"
import { IconPlaceholder } from "../ui/icon-placeholder"

import { MESSAGE_ANIMATIONS } from "../components/message-animations"
import type { MessageAnimationId } from "../components/message-animations"
import { MessageAnimated } from "../components/message-animated"
import { createChat } from "../../../lib/tanstack-ai"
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
import { css } from "@kirana-style/core"
import { theme } from "../../../core/tokens"
import {
  containerSize,
  fontSize,
  lineHeight,
  space,
} from "../../../core/scales"
import { cardCtx } from "../../../core/context"
import { page } from "../../../styles/page.styles"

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

export default function MessageScrollerAnimationTanstackAi() {
  const { messages, append, setMessages, status } = useChat({
    initialMessages,
    connection,
    threadId: "message-scroller-animation",
  })
  const [presetId, setPresetId] = createSignal<MessageAnimationId>("fade")
  const nextMessage = createMemo(() => chat.next(messages()))
  const isBusy = createMemo(
    () => status() === "submitted" || status() === "streaming"
  )
  const preset = () => MESSAGE_ANIMATIONS[presetId()]

  return (
    <div sx={page.example}>
      <div sx={styles.div}>
        <Card sx={styles.card}>
          <CardHeader sx={styles.cardHeader}>
            <CardTitle>Animation</CardTitle>
            <CardDescription>
              Choose how user messages are animated when they are added to the
              conversation.
            </CardDescription>
            <CardAction sx={styles.cardAction}>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Reset animated messages"
                disabled={messages().length === 0 || isBusy()}
                onClick={() => {
                  setMessages(initialMessages)
                }}
              >
                <IconPlaceholder
                  lucide="RotateCwIcon"
                  tabler="IconRotateClockwise2"
                  hugeicons="Rotate01Icon"
                  phosphor="ArrowClockwiseIcon"
                  remixicon="RiRefreshLine"
                />
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent sx={styles.cardContent}>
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
                    <EmptyTitle>No Messages Yet</EmptyTitle>
                    <EmptyDescription>
                      Click the button below to send the first message.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              }
            >
              <MessageScrollerProvider>
                <MessageScroller>
                  <MessageScrollerViewport>
                    <MessageScrollerContent
                      aria-busy={isBusy()}
                      sx={styles.messageScrollerContent}
                    >
                      <For each={messages()} keyed={(message) => message.id}>
                        {(message) => (
                          <MessageAnimated
                            message={message()}
                            animationPreset={preset()}
                            userVariant="muted"
                            assistantVariant="ghost"
                          />
                        )}
                      </For>
                    </MessageScrollerContent>
                  </MessageScrollerViewport>
                  <MessageScrollerButton />
                </MessageScroller>
              </MessageScrollerProvider>
            </Show>
          </CardContent>
          <CardFooter sx={styles.cardFooter}>
            <Select
              items={Object.values(MESSAGE_ANIMATIONS).map((animation) => ({
                label: animation.name,
                value: animation.id,
              }))}
              value={presetId()}
              onValueChange={(details: { value: string }) => {
                setPresetId(details.value as MessageAnimationId)
              }}
            >
              <SelectTrigger aria-label="Animation preset">
                <SelectValue>{() => preset().name}</SelectValue>
              </SelectTrigger>
              <SelectContent align="start" side="top">
                <SelectGroup>
                  <For each={Object.values(MESSAGE_ANIMATIONS)}>
                    {(animation) => (
                      <SelectItem value={animation.id}>
                        {animation.name}
                      </SelectItem>
                    )}
                  </For>
                </SelectGroup>
              </SelectContent>
            </Select>
            <Button
              type="button"
              size="icon"
              sx={styles.button}
              disabled={!nextMessage() || isBusy()}
              onClick={() => {
                const next = nextMessage()
                if (!next || isBusy()) return
                void append(next)
              }}
            >
              <IconPlaceholder
                lucide="ArrowUpIcon"
                tabler="IconArrowUp"
                hugeicons="ArrowUp02Icon"
                phosphor="ArrowUpIcon"
                remixicon="RiArrowUpLine"
              />
              <span sx={styles.span}>Send Message</span>
            </Button>
          </CardFooter>
        </Card>
        <div sx={styles.div2}>
          Select an animation then click send to see it in action.
        </div>
      </div>
    </div>
  )
}
