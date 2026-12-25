/**
 * What a MessageScrollerProvider hands the scroller's parts and its hooks, as React's context
 * does: the root's options (getters, so they follow the provider's props), the root's actions,
 * and two values a component beside the scroller reads, whether there is more to scroll to
 * (`scrollable`) and which messages are in view (`visibility`). The hooks return objects whose
 * fields are getters, read in a template, `$derived` or `$effect` as reactive values.
 */
import { getContext, setContext } from "svelte"
import { createSubscriber } from "svelte/reactivity"
import type {
  MessageScrollerActions,
  MessageScrollerInitial,
  MessageScrollerItemScrollOptions,
} from "@kirana-ui/svelte"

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

/** The provider's props, as getters. */
export type MessageScrollerProviderOptions = {
  readonly autoScroll?: boolean | undefined
  readonly defaultScrollPosition?:
    | MessageScrollerDefaultScrollPosition
    | undefined
  readonly scrollEdgeThreshold?: number | undefined
  readonly scrollPreviousItemPeek?: number | undefined
  readonly scrollMargin?: number | undefined
}

/** A value a component outside the scroller subscribes to. */
function createStore<T>(initial: T, equal: (a: T, b: T) => boolean) {
  let value = initial
  const listeners = new Set<() => void>()
  return {
    get: () => value,
    set(next: T) {
      if (equal(value, next)) return
      value = next
      for (const listener of listeners) listener()
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

const NO_VISIBILITY: MessageScrollerVisibilityState = {
  currentAnchorId: null,
  visibleMessageIds: [],
}

const INITIAL: Record<
  MessageScrollerDefaultScrollPosition,
  MessageScrollerInitial
> = { start: "top", end: "bottom", "last-anchor": "last-anchor" }

export type MessageScrollerContext = {
  readonly follow: boolean
  readonly initial: MessageScrollerInitial
  readonly threshold: number
  readonly peek: number
  readonly scrollMargin: number
  readonly keepPlace: boolean
  setKeepPlace: (keepPlace: boolean) => void
  /** The root's `actionsRef`. */
  actions: { current: MessageScrollerActions | null }
  setScrollable: (scrollable: MessageScrollerScrollable) => void
  readonly scrollable: MessageScrollerScrollable
  /** What the root says of where the reader is: the turn they are in, and the items in view. */
  setCurrentAnchorId: (currentAnchorId: string | null) => void
  setVisibleMessageIds: (visibleMessageIds: readonly string[]) => void
  readonly visibility: MessageScrollerVisibilityState
}

/** The primitive's options for a jump to an item, from shadcn/ui's. */
function itemOptions({
  align,
  ...options
}: MessageScrollerScrollOptions = {}): MessageScrollerItemScrollOptions {
  return align === undefined ? options : { ...options, block: align }
}

/** The context of a provider with these props (or none: the defaults). */
export function createMessageScrollerContext(
  options: MessageScrollerProviderOptions = {}
): MessageScrollerContext {
  const peek = () => options.scrollPreviousItemPeek ?? 64
  const margin = () => options.scrollMargin ?? 0
  const keepPlace = createStore<boolean>(true, Object.is)
  const scrollable = createStore<MessageScrollerScrollable>(
    { start: false, end: false },
    (a, b) => a.start === b.start && a.end === b.end
  )
  const visibility = createStore<MessageScrollerVisibilityState>(
    NO_VISIBILITY,
    (a, b) =>
      a.currentAnchorId === b.currentAnchorId &&
      a.visibleMessageIds.length === b.visibleMessageIds.length &&
      a.visibleMessageIds.every((id, i) => id === b.visibleMessageIds[i])
  )
  const trackKeepPlace = createSubscriber(keepPlace.subscribe)
  const trackScrollable = createSubscriber(scrollable.subscribe)
  const trackVisibility = createSubscriber(visibility.subscribe)

  return {
    get follow() {
      return options.autoScroll ?? false
    },
    get initial() {
      return INITIAL[options.defaultScrollPosition ?? "end"]
    },
    get threshold() {
      return options.scrollEdgeThreshold ?? 8
    },
    get peek() {
      return peek()
    },
    get scrollMargin() {
      return margin()
    },
    get keepPlace() {
      trackKeepPlace()
      return keepPlace.get()
    },
    setKeepPlace: keepPlace.set,
    actions: { current: null },
    setScrollable: scrollable.set,
    get scrollable() {
      trackScrollable()
      return scrollable.get()
    },
    setCurrentAnchorId: (currentAnchorId) =>
      visibility.set({ ...visibility.get(), currentAnchorId }),
    setVisibleMessageIds: (visibleMessageIds) =>
      visibility.set({
        ...visibility.get(),
        visibleMessageIds: [...visibleMessageIds],
      }),
    get visibility() {
      trackVisibility()
      return visibility.get()
    },
  }
}

const MESSAGE_SCROLLER = Symbol("message-scroller")

export function provideMessageScrollerContext(context: MessageScrollerContext) {
  return setContext(MESSAGE_SCROLLER, context)
}

/** The provider's context, or `undefined` outside one. */
export function readMessageScrollerContext() {
  return getContext<MessageScrollerContext | undefined>(MESSAGE_SCROLLER)
}

function useMessageScrollerContext(name: string) {
  const context = readMessageScrollerContext()
  if (!context)
    throw new Error(`${name} must be used within a MessageScrollerProvider.`)
  return context
}

/**
 * Moves the scroller from a component inside its provider, as upstream's hook does. Called while
 * a component initialises; the functions are called from a handler or an effect.
 */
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
 * Whether there is more to scroll to above (`start`) and below (`end`): an object whose fields
 * are reactive getters (`scrollable.end` in a template or `$derived`).
 */
export function useMessageScrollerScrollable(): Readonly<MessageScrollerScrollable> {
  const context = useMessageScrollerContext("useMessageScrollerScrollable")
  return {
    get start() {
      return context.scrollable.start
    },
    get end() {
      return context.scrollable.end
    },
  }
}

/**
 * The messages in view, and the anchored turn the reader is in, as the root says them: an object
 * whose fields are reactive getters, read in a template, `$derived` or `$effect`.
 */
export function useMessageScrollerVisibility(): Readonly<MessageScrollerVisibilityState> {
  const context = useMessageScrollerContext("useMessageScrollerVisibility")
  return {
    get currentAnchorId() {
      return context.visibility.currentAnchorId
    },
    get visibleMessageIds() {
      return context.visibility.visibleMessageIds
    },
  }
}
