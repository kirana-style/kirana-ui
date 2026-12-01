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
} from "@kirana-ui/svelte"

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

/** The provider's props, as getters. */
export type MessageScrollerProviderOptions = {
  readonly autoScroll?: boolean
  readonly defaultScrollPosition?: MessageScrollerDefaultScrollPosition
  readonly scrollEdgeThreshold?: number
  readonly scrollPreviousItemPeek?: number
  readonly scrollMargin?: number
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
    observed: () => listeners.size > 0,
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
  viewport: { current: HTMLElement | null }
  setScrollable: (scrollable: MessageScrollerScrollable) => void
  readonly scrollable: MessageScrollerScrollable
  readonly visibility: MessageScrollerVisibilityState
  syncVisibility: () => void
  destroy: () => void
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
  const viewport: { current: HTMLElement | null } = { current: null }
  let frame = 0
  function syncVisibility() {
    if (!visibility.observed() || frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      const element = viewport.current
      visibility.set(
        element ? readVisibility(element, margin() + peek()) : NO_VISIBILITY
      )
    })
  }
  const trackKeepPlace = createSubscriber(keepPlace.subscribe)
  const trackScrollable = createSubscriber(scrollable.subscribe)
  // Measured only while something reads it.
  const trackVisibility = createSubscriber((update) => {
    const unsubscribe = visibility.subscribe(update)
    syncVisibility()
    return unsubscribe
  })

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
    viewport,
    setScrollable: scrollable.set,
    get scrollable() {
      trackScrollable()
      return scrollable.get()
    },
    get visibility() {
      trackVisibility()
      return visibility.get()
    },
    syncVisibility,
    destroy: () => cancelAnimationFrame(frame),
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
 * The messages in view, and the anchored turn at the top of it (PF-111): an object whose fields
 * are reactive getters, measured while a template, `$derived` or `$effect` reads one.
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
