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
