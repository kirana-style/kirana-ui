/**
 * Upstream's `MessageAnimated` (`@/components/message-animated`), which its chat demos draw each
 * message with: a message scroller item holding the message's bubble, one paragraph per blank-line
 * break. A user's message plays its preset's entrance (`message-animations.ts`, CSS keyframes in
 * place of Motion's variants); an assistant's streams in place. It takes the AI SDK's messages and
 * TanStack AI's alike: a text part's `text` or `content`, and a `reasoning` or `thinking` part
 * drawn as upstream's Reasoning block.
 *
 * It is the item itself, as React's renders one: `<div kuiMessageAnimated [message]="message">`
 * inside a `kuiMessageScrollerContent`, hosting the registry's `kuiMessageScrollerItem` (its
 * `messageId` the message's id, its `scrollAnchor` true for a user's message unless told).
 */
import { Component, computed, inject, input, linkedSignal } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css, select } from "@kirana-style/core"
import { theme } from "../../../core/tokens"
import { fontSize, fontWeight, lineHeight, space } from "../../../core/scales"
import { IconPlaceholder } from "../../../icons/angular"
import { Bubble, BubbleContent } from "../ui/bubble"
import { Message, MessageContent } from "../ui/message"
import { MessageScrollerItem } from "../ui/message-scroller"
import { MESSAGE_ANIMATIONS } from "./message-animations"
import type { MessageAnimationPreset } from "./message-animations"

type BubbleVariant = Bubble["variant"] extends () => infer V ? V : never

const styles = {
  // `space-y-2`.
  paragraphs: css({
    [select.child(":not(:last-child)")]: { marginBottom: space[2] },
  }),
  // `whitespace-pre-wrap`.
  paragraph: css({ whiteSpace: "pre-wrap" }),
  // `w-full border-l-2 border-muted-foreground/30 pl-3 text-muted-foreground`.
  reasoning: css({
    width: "100%",
    borderLeftWidth: "2px",
    borderLeftStyle: "solid",
    borderLeftColor: `color-mix(in oklab, ${theme.mutedForeground} 30%, transparent)`,
    paddingLeft: space[3],
    color: theme.mutedForeground,
  }),
  // `mb-1 flex items-center gap-1.5 text-xs font-medium`, its icon `size-3.5`.
  reasoningTitle: css({
    marginBottom: space[1],
    display: "flex",
    alignItems: "center",
    gap: space["1.5"],
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    fontWeight: fontWeight.medium,
    [select.child("svg")]: { width: space["3.5"], height: space["3.5"] },
  }),
  // `space-y-1.5 text-sm`.
  reasoningText: css({
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    [select.child(":not(:last-child)")]: { marginBottom: space["1.5"] },
  }),
}

/**
 * A chat message, its text in parts or whole: an AI SDK `UIMessage` (a part's `text`) or a TanStack
 * AI one (its `content`).
 */
export type MessageAnimatedMessage = {
  id: string
  role: string
  text?: string | undefined
  parts?:
    | ReadonlyArray<{ type: string; text?: unknown; content?: unknown }>
    | undefined
}

/** What a message shows: its text parts, and its reasoning (the AI SDK) or thinking (TanStack AI). */
function contentPartsOf(message: MessageAnimatedMessage) {
  if (message.parts) {
    return message.parts.flatMap((part, index) => {
      const type =
        part.type === "reasoning" || part.type === "thinking"
          ? "reasoning"
          : part.type === "text"
            ? "text"
            : null
      const text =
        typeof part.text === "string"
          ? part.text
          : typeof part.content === "string"
            ? part.content
            : null
      return type && text !== null
        ? [
            {
              key: `${message.id}-${index}`,
              type,
              paragraphs: paragraphsOf(text),
            },
          ]
        : []
    })
  }
  return typeof message.text === "string"
    ? [
        {
          key: `${message.id}-text`,
          type: "text",
          paragraphs: paragraphsOf(message.text),
        },
      ]
    : []
}

function paragraphsOf(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

@Component({
  selector: "[kuiMessageAnimated]",
  imports: [
    Bubble,
    BubbleContent,
    Message,
    MessageContent,
    IconPlaceholder,
    SxDirective,
  ],
  hostDirectives: [{ directive: MessageScrollerItem, inputs: ["sx"] }],
  template: `
    <div kuiMessage [align]="user() ? 'end' : 'start'">
      <div kuiMessageContent>
        @for (part of parts(); track part.key) {
          @if (part.type === "reasoning") {
            <div [sx]="styles.reasoning">
              <div [sx]="styles.reasoningTitle">
                <svg
                  iconPlaceholder
                  lucide="BrainIcon"
                  tabler="IconBrain"
                  hugeicons="AiBrainIcon"
                  phosphor="BrainIcon"
                  remixicon="RiBrainLine"
                ></svg>
                Reasoning
              </div>
              <div [sx]="styles.reasoningText">
                @for (paragraph of part.paragraphs; track $index) {
                  <p [sx]="styles.paragraph">{{ paragraph }}</p>
                }
              </div>
            </div>
          } @else {
            <div
              kuiBubble
              [variant]="user() ? userVariant() : assistantVariant()"
            >
              <div kuiBubbleContent [sx]="styles.paragraphs">
                @for (paragraph of part.paragraphs; track $index) {
                  <p [sx]="styles.paragraph">{{ paragraph }}</p>
                }
              </div>
            </div>
          }
        }
      </div>
    </div>
  `,
})
export class MessageAnimated {
  readonly message = input.required<MessageAnimatedMessage>()
  readonly animationPreset = input<MessageAnimationPreset>(
    MESSAGE_ANIMATIONS["slide-up"]
  )
  readonly assistantVariant = input<BubbleVariant>("ghost")
  readonly userVariant = input<BubbleVariant>("muted")
  readonly scrollAnchor = input<boolean>()
  protected readonly user = computed(() => this.message().role === "user")
  protected readonly parts = computed(() => contentPartsOf(this.message()))
  // The preset the message entered with: Motion plays `initial` once, at mount, where a changed
  // animation name would play again.
  readonly #entrance = linkedSignal<
    MessageAnimationPreset,
    MessageAnimationPreset
  >({
    source: this.animationPreset,
    computation: (preset, previous) => previous?.value ?? preset,
  })
  protected readonly styles = styles

  constructor() {
    const item = inject(MessageScrollerItem, { self: true })
    item.bind({
      messageId: () => this.message().id,
      scrollAnchor: () =>
        this.user() ? (this.scrollAnchor() ?? true) : !!this.scrollAnchor(),
      sx: () => this.user() && this.#entrance().sx,
    })
  }
}
