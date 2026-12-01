import type {
  MessageScrollerActions,
  MessageScrollerInitial,
} from "@kirana-ui/vue"
import { computed, inject, onScopeDispose, ref, shallowRef } from "vue"
import type { InjectionKey, Ref, ShallowRef } from "vue"

/*
 * The registry's Message Scroller keeps shadcn/ui's API (a provider, its three hooks, `messageId`
 * and `scrollAnchor`, `start` and `end`) over Kirana Primitives' message scroller, whose root takes
 * what shadcn/ui's provider takes: `autoScroll` is `follow`, `defaultScrollPosition` is `initial`,
 * `scrollEdgeThreshold` is `threshold`, `scrollPreviousItemPeek` is `peek`, and the viewport's
 * `preserveScrollOnPrepend` is the root's `keepPlace`. The provider holds what the hooks read,
 * so a component beside the scroller (a status bar, an outline) reads it as upstream's does.
 */

export type MessageScrollerDefaultScrollPosition =
  | "start"
  | "end"
  | "last-anchor"
export type MessageScrollerButtonDirection = "start" | "end"
export type MessageScrollerScrollAlign = "start" | "center" | "end" | "nearest"

/**
 * shadcn/ui's scroll options. The primitive's actions take none (PF-112): every scroll goes as
 * the primitive moves, an item to the top of the view less the provider's `scrollMargin`.
 */
export type MessageScrollerScrollOptions = {
  align?: MessageScrollerScrollAlign
  behavior?: ScrollBehavior
  scrollMargin?: number
}

export type MessageScrollerScrollable = { start: boolean; end: boolean }

export type MessageScrollerVisibilityState = {
  currentAnchorId: string | null
  visibleMessageIds: string[]
}

export type MessageScrollerProviderProps = {
  autoScroll?: boolean
  defaultScrollPosition?: MessageScrollerDefaultScrollPosition
  scrollEdgeThreshold?: number
  scrollPreviousItemPeek?: number
  scrollMargin?: number
}

type Options = Required<MessageScrollerProviderProps>

export type MessageScrollerContext = {
  options: Readonly<Ref<Options>>
  initial: Readonly<Ref<MessageScrollerInitial>>
  keepPlace: Ref<boolean>
  actions: { current: MessageScrollerActions | null }
  viewport: ShallowRef<HTMLElement | null>
  scrollable: ShallowRef<MessageScrollerScrollable>
  visibility: ShallowRef<MessageScrollerVisibilityState>
  /** Counts a reader of the visibility, which is measured only while one is; returns its release. */
  observe: () => () => void
  syncVisibility: () => void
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

/**
 * Which messages are in view and which anchored turn is at the top: the primitive does not say
 * (PF-111), so the provider reads the items' boxes against the viewport, below `scrollMargin` and
 * `peek` as upstream's does, while a component reads `useMessageScrollerVisibility()`.
 */
function readVisibility(
  viewport: HTMLElement,
  top: number
): MessageScrollerVisibilityState {
  const box = viewport.getBoundingClientRect()
  const line = box.top + top
  const visibleMessageIds: string[] = []
  let currentAnchorId: string | null = null
  for (const item of viewport.querySelectorAll<HTMLElement>(
    "[data-message-id]"
  )) {
    const id = item.dataset.messageId
    if (!id) continue
    const rect = item.getBoundingClientRect()
    if (rect.bottom > line && rect.top < box.bottom) visibleMessageIds.push(id)
    if (item.dataset.scrollAnchor === "true" && rect.top <= line + 0.5)
      currentAnchorId = id
  }
  return visibleMessageIds.length === 0 && currentAnchorId === null
    ? NO_VISIBILITY
    : { currentAnchorId, visibleMessageIds }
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
  const viewport = shallowRef<HTMLElement | null>(null)
  const visibility = shallowRef(NO_VISIBILITY)
  let observers = 0
  let frame = 0
  const syncVisibility = () => {
    if (observers === 0 || frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      const element = viewport.value
      const { scrollMargin, scrollPreviousItemPeek } = options.value
      const next = element
        ? readVisibility(element, scrollMargin + scrollPreviousItemPeek)
        : NO_VISIBILITY
      if (!sameVisibility(visibility.value, next)) visibility.value = next
    })
  }
  onScopeDispose(() => cancelAnimationFrame(frame))
  return {
    options,
    initial: computed(() => INITIAL[options.value.defaultScrollPosition]),
    keepPlace: ref(true),
    actions: { current: null },
    viewport,
    scrollable: shallowRef({ start: false, end: false }),
    visibility,
    observe() {
      observers++
      syncVisibility()
      return () => {
        observers--
      }
    },
    syncVisibility,
  }
}

export function useMessageScrollerContext(name: string) {
  const context = inject(MESSAGE_SCROLLER, null)
  if (!context)
    throw new Error(`${name} must be used within a MessageScrollerProvider.`)
  return context
}

/** Moves the scroller from a component inside its provider, as upstream's hook does. */
export function useMessageScroller() {
  const { actions } = useMessageScrollerContext("useMessageScroller")
  return {
    // The options are not the primitive's to take (PF-112).
    scrollToEnd: (_options?: MessageScrollerScrollOptions) => {
      if (!actions.current) return false
      actions.current.scrollToBottom()
      return true
    },
    scrollToStart: (_options?: MessageScrollerScrollOptions) => {
      if (!actions.current) return false
      actions.current.scrollToTop()
      return true
    },
    scrollToMessage: (
      messageId: string,
      _options?: MessageScrollerScrollOptions
    ) => actions.current?.scrollToItem(messageId) ?? false,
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
 * The messages in view, and the anchored turn at the top of it (PF-111), each a read-only ref.
 * They are measured while a component that called this is mounted.
 */
export function useMessageScrollerVisibility(): {
  currentAnchorId: Readonly<Ref<string | null>>
  visibleMessageIds: Readonly<Ref<string[]>>
} {
  const { visibility, observe } = useMessageScrollerContext(
    "useMessageScrollerVisibility"
  )
  onScopeDispose(observe())
  return {
    currentAnchorId: computed(() => visibility.value.currentAnchorId),
    visibleMessageIds: computed(() => visibility.value.visibleMessageIds),
  }
}
