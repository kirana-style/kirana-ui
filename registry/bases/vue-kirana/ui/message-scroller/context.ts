import type {
  MessageScrollerActions,
  MessageScrollerInitial,
  MessageScrollerItemScrollOptions,
} from "@kirana-ui/vue"
import { computed, inject, ref, shallowRef } from "vue"
import type { InjectionKey, Ref, ShallowRef } from "vue"

/*
 * The registry's Message Scroller keeps shadcn/ui's API (a provider, its three hooks, `messageId`
 * and `scrollAnchor`, `start` and `end`) over Kirana Primitives' message scroller, whose root takes
 * what shadcn/ui's provider takes: `autoScroll` is `follow`, `defaultScrollPosition` is `initial`,
 * `scrollEdgeThreshold` is `threshold`, `scrollPreviousItemPeek` is `peek`, and the viewport's
 * `preserveScrollOnPrepend` is the root's `keepPlace`. The provider holds what the hooks read
 * (the root's actions, and what it says of where the reader is), so a component beside the
 * scroller (a status bar, an outline) reads it as upstream's does.
 */

export type MessageScrollerDefaultScrollPosition =
  | "start"
  | "end"
  | "last-anchor"
export type MessageScrollerButtonDirection = "start" | "end"
export type MessageScrollerScrollAlign = "start" | "center" | "end" | "nearest"

/** shadcn/ui's scroll options: `align` is the primitive's `block`, the others its own. */
export type MessageScrollerScrollOptions = {
  align?: MessageScrollerScrollAlign | undefined
  behavior?: ScrollBehavior | undefined
  scrollMargin?: number | undefined
}

export type MessageScrollerScrollable = { start: boolean; end: boolean }

export type MessageScrollerVisibilityState = {
  currentAnchorId: string | null
  visibleMessageIds: string[]
}

export type MessageScrollerProviderProps = {
  autoScroll?: boolean | undefined
  defaultScrollPosition?: MessageScrollerDefaultScrollPosition | undefined
  scrollEdgeThreshold?: number | undefined
  scrollPreviousItemPeek?: number | undefined
  scrollMargin?: number | undefined
}

type Options = {
  [K in keyof MessageScrollerProviderProps]-?: Exclude<
    MessageScrollerProviderProps[K],
    undefined
  >
}

export type MessageScrollerContext = {
  options: Readonly<Ref<Options>>
  initial: Readonly<Ref<MessageScrollerInitial>>
  keepPlace: Ref<boolean>
  actions: { current: MessageScrollerActions | null }
  scrollable: ShallowRef<MessageScrollerScrollable>
  visibility: ShallowRef<MessageScrollerVisibilityState>
  /** Takes what the root says of where the reader is, leaving the rest as it was. */
  setVisibility: (next: Partial<MessageScrollerVisibilityState>) => void
}

export const MESSAGE_SCROLLER: InjectionKey<MessageScrollerContext> =
  Symbol("message-scroller")

const INITIAL: Record<
  MessageScrollerDefaultScrollPosition,
  MessageScrollerInitial
> = { start: "top", end: "bottom", "last-anchor": "last-anchor" }

const NO_VISIBILITY: MessageScrollerVisibilityState = {
  currentAnchorId: null,
  visibleMessageIds: [],
}

const sameVisibility = (
  a: MessageScrollerVisibilityState,
  b: MessageScrollerVisibilityState
) =>
  a.currentAnchorId === b.currentAnchorId &&
  a.visibleMessageIds.length === b.visibleMessageIds.length &&
  a.visibleMessageIds.every((id, i) => id === b.visibleMessageIds[i])

/** The provider's state, from its props read as a getter (called in a component's setup). */
export function createMessageScrollerContext(
  props: () => MessageScrollerProviderProps
): MessageScrollerContext {
  const options = computed<Options>(() => {
    const {
      autoScroll = false,
      defaultScrollPosition = "end",
      scrollEdgeThreshold = 8,
      scrollPreviousItemPeek = 64,
      scrollMargin = 0,
    } = props()
    return {
      autoScroll,
      defaultScrollPosition,
      scrollEdgeThreshold,
      scrollPreviousItemPeek,
      scrollMargin,
    }
  })
  const visibility = shallowRef(NO_VISIBILITY)
  return {
    options,
    initial: computed(() => INITIAL[options.value.defaultScrollPosition]),
    keepPlace: ref(true),
    actions: { current: null },
    scrollable: shallowRef({ start: false, end: false }),
    visibility,
    setVisibility(next) {
      const merged = { ...visibility.value, ...next }
      if (!sameVisibility(visibility.value, merged)) visibility.value = merged
    },
  }
}

export function useMessageScrollerContext(name: string) {
  const context = inject(MESSAGE_SCROLLER, null)
  if (!context)
    throw new Error(`${name} must be used within a MessageScrollerProvider.`)
  return context
}

/** The primitive's options for a jump to an item, from shadcn/ui's. */
function itemOptions({
  align,
  ...options
}: MessageScrollerScrollOptions = {}): MessageScrollerItemScrollOptions {
  return align === undefined ? options : { ...options, block: align }
}

/** Moves the scroller from a component inside its provider, as upstream's hook does. */
export function useMessageScroller() {
  const { actions } = useMessageScrollerContext("useMessageScroller")
  return {
    // An end takes how it gets there, and nothing of where an item is put.
    scrollToEnd: (options?: MessageScrollerScrollOptions) => {
      if (!actions.current) return false
      actions.current.scrollToBottom({ behavior: options?.behavior })
      return true
    },
    scrollToStart: (options?: MessageScrollerScrollOptions) => {
      if (!actions.current) return false
      actions.current.scrollToTop({ behavior: options?.behavior })
      return true
    },
    scrollToMessage: (
      messageId: string,
      options?: MessageScrollerScrollOptions
    ) =>
      actions.current?.scrollToItem(messageId, itemOptions(options)) ?? false,
  }
}

/**
 * Whether there is more to scroll to above (`start`) and below (`end`), each a read-only ref,
 * so they can be taken apart: `const { start, end } = useMessageScrollerScrollable()`.
 */
export function useMessageScrollerScrollable(): {
  start: Readonly<Ref<boolean>>
  end: Readonly<Ref<boolean>>
} {
  const { scrollable } = useMessageScrollerContext(
    "useMessageScrollerScrollable"
  )
  return {
    start: computed(() => scrollable.value.start),
    end: computed(() => scrollable.value.end),
  }
}

/**
 * The messages in view, and the anchored turn the reader is in, as the root says them, each a
 * read-only ref.
 */
export function useMessageScrollerVisibility(): {
  currentAnchorId: Readonly<Ref<string | null>>
  visibleMessageIds: Readonly<Ref<string[]>>
} {
  const { visibility } = useMessageScrollerContext(
    "useMessageScrollerVisibility"
  )
  return {
    currentAnchorId: computed(() => visibility.value.currentAnchorId),
    visibleMessageIds: computed(() => visibility.value.visibleMessageIds),
  }
}
