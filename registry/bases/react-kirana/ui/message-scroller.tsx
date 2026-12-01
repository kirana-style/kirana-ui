"use client"

import * as React from "react"
import type {
  MessageScrollerActions,
  MessageScrollerInitial,
} from "@kirana-ui/react"
import { MessageScroller as MessageScrollerPrimitive } from "@kirana-ui/react/message-scroller"
import { props as styleProps } from "@kirana-style/core"

import { Button } from "./button"
import { IconPlaceholder } from "../../../icons/icon-placeholder"
import type { Sx } from "../../../lib/sx"
import { messageScroller } from "../../../styles/message-scroller.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"

/*
 * The registry's Message Scroller keeps shadcn/ui's API (a provider, its three hooks, `messageId`
 * and `scrollAnchor`, `start` and `end`) over Kirana Primitives' message scroller, whose root takes
 * what shadcn/ui's provider takes: `autoScroll` is `follow`, `defaultScrollPosition` is `initial`,
 * `scrollEdgeThreshold` is `threshold`, `scrollPreviousItemPeek` is `peek`, and the viewport's
 * `preserveScrollOnPrepend` is the root's `keepPlace`. The provider holds what the hooks read,
 * so a component beside the scroller (a status bar, an outline) reads it as upstream's does.
 */

type Own<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  "className"
> & { sx?: Sx }

type MessageScrollerDefaultScrollPosition = "start" | "end" | "last-anchor"
type MessageScrollerButtonDirection = "start" | "end"
type MessageScrollerScrollAlign = "start" | "center" | "end" | "nearest"

/**
 * shadcn/ui's scroll options. The primitive's actions take none (PF-112): every scroll goes as
 * the primitive moves, an item to the top of the view less the provider's `scrollMargin`.
 */
type MessageScrollerScrollOptions = {
  align?: MessageScrollerScrollAlign
  behavior?: ScrollBehavior
  scrollMargin?: number
}

type MessageScrollerScrollable = { start: boolean; end: boolean }

type MessageScrollerVisibilityState = {
  currentAnchorId: string | null
  visibleMessageIds: string[]
}

type MessageScrollerProviderProps = {
  children?: React.ReactNode
  autoScroll?: boolean
  defaultScrollPosition?: MessageScrollerDefaultScrollPosition
  scrollEdgeThreshold?: number
  scrollPreviousItemPeek?: number
  scrollMargin?: number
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
      return () => listeners.delete(listener)
    },
    observed: () => listeners.size > 0,
  }
}

const NO_VISIBILITY: MessageScrollerVisibilityState = {
  currentAnchorId: null,
  visibleMessageIds: [],
}

type Context = {
  follow: boolean
  initial: MessageScrollerInitial
  threshold: number
  peek: number
  scrollMargin: number
  keepPlace: boolean
  setKeepPlace: (keepPlace: boolean) => void
  actions: React.RefObject<MessageScrollerActions | null>
  viewport: React.RefObject<HTMLDivElement | null>
  setViewport: (element: HTMLDivElement | null) => void
  scrollable: ReturnType<typeof createStore<MessageScrollerScrollable>>
  visibility: ReturnType<typeof createStore<MessageScrollerVisibilityState>>
  syncVisibility: () => void
}

const MessageScrollerContext = React.createContext<Context | null>(null)

function useMessageScrollerContext(name: string) {
  const context = React.useContext(MessageScrollerContext)
  if (!context)
    throw new Error(`${name} must be used within a MessageScrollerProvider.`)
  return context
}

const INITIAL: Record<
  MessageScrollerDefaultScrollPosition,
  MessageScrollerInitial
> = { start: "top", end: "bottom", "last-anchor": "last-anchor" }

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

function MessageScrollerProvider({
  children,
  autoScroll = false,
  defaultScrollPosition = "end",
  scrollEdgeThreshold = 8,
  scrollPreviousItemPeek = 64,
  scrollMargin = 0,
}: MessageScrollerProviderProps) {
  const [keepPlace, setKeepPlace] = React.useState(true)
  const actions = React.useRef<MessageScrollerActions | null>(null)
  const viewport = React.useRef<HTMLDivElement | null>(null)
  const frame = React.useRef(0)
  const setViewport = React.useCallback((element: HTMLDivElement | null) => {
    viewport.current = element
  }, [])
  const top = scrollMargin + scrollPreviousItemPeek
  const [scrollable] = React.useState(() =>
    createStore<MessageScrollerScrollable>(
      { start: false, end: false },
      (a, b) => a.start === b.start && a.end === b.end
    )
  )
  const [visibility] = React.useState(() =>
    createStore<MessageScrollerVisibilityState>(
      NO_VISIBILITY,
      (a, b) =>
        a.currentAnchorId === b.currentAnchorId &&
        a.visibleMessageIds.length === b.visibleMessageIds.length &&
        a.visibleMessageIds.every((id, i) => id === b.visibleMessageIds[i])
    )
  )
  const syncVisibility = React.useCallback(() => {
    if (!visibility.observed() || frame.current) return
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      const element = viewport.current
      visibility.set(element ? readVisibility(element, top) : NO_VISIBILITY)
    })
  }, [visibility, top])
  React.useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const context = React.useMemo<Context>(
    () => ({
      follow: autoScroll,
      initial: INITIAL[defaultScrollPosition],
      threshold: scrollEdgeThreshold,
      peek: scrollPreviousItemPeek,
      scrollMargin,
      keepPlace,
      setKeepPlace,
      actions,
      viewport,
      setViewport,
      scrollable,
      visibility,
      syncVisibility,
    }),
    [
      autoScroll,
      defaultScrollPosition,
      scrollEdgeThreshold,
      scrollPreviousItemPeek,
      scrollMargin,
      keepPlace,
      setViewport,
      scrollable,
      visibility,
      syncVisibility,
    ]
  )

  return (
    <MessageScrollerContext.Provider value={context}>
      {children}
    </MessageScrollerContext.Provider>
  )
}

/** Moves the scroller from a component inside its provider, as upstream's hook does. */
function useMessageScroller() {
  const { actions } = useMessageScrollerContext("useMessageScroller")
  return React.useMemo(
    () => ({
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
    }),
    [actions]
  )
}

/** Whether there is more to scroll to above (`start`) and below (`end`). */
function useMessageScrollerScrollable(): MessageScrollerScrollable {
  const { scrollable } = useMessageScrollerContext(
    "useMessageScrollerScrollable"
  )
  return React.useSyncExternalStore(
    scrollable.subscribe,
    scrollable.get,
    scrollable.get
  )
}

/** The messages in view, and the anchored turn at the top of it (PF-111). */
function useMessageScrollerVisibility(): MessageScrollerVisibilityState {
  const { visibility, syncVisibility } = useMessageScrollerContext(
    "useMessageScrollerVisibility"
  )
  const subscribe = React.useCallback(
    (listener: () => void) => {
      const unsubscribe = visibility.subscribe(listener)
      syncVisibility()
      return unsubscribe
    },
    [visibility, syncVisibility]
  )
  return React.useSyncExternalStore(subscribe, visibility.get, visibility.get)
}

function MessageScrollerRoot({
  sx,
  ref,
  onAtTopChange,
  onAtBottomChange,
  ...props
}: Own<typeof MessageScrollerPrimitive.Root>) {
  const context = useMessageScrollerContext("MessageScroller")
  const { scrollable, syncVisibility } = context
  const root = React.useRef<HTMLDivElement | null>(null)
  const setRef = React.useCallback(
    (element: HTMLDivElement | null) => {
      root.current = element
      if (typeof ref === "function") ref(element)
      else if (ref) ref.current = element
    },
    [ref]
  )

  // The root's `data-at-top` and `data-at-bottom` are what the scrollable hook reads.
  React.useLayoutEffect(() => {
    const element = root.current
    if (!element) return
    const read = () =>
      scrollable.set({
        start: !element.hasAttribute("data-at-top"),
        end: !element.hasAttribute("data-at-bottom"),
      })
    read()
    const observer = new MutationObserver(read)
    observer.observe(element, {
      attributes: true,
      attributeFilter: ["data-at-top", "data-at-bottom"],
    })
    return () => observer.disconnect()
  }, [scrollable])

  return (
    <MessageScrollerPrimitive.Root
      data-slot="message-scroller"
      ref={setRef}
      initial={context.initial}
      threshold={context.threshold}
      follow={context.follow}
      peek={context.peek}
      scrollMargin={context.scrollMargin}
      keepPlace={context.keepPlace}
      actionsRef={context.actions}
      onAtTopChange={(atTop, details) => {
        syncVisibility()
        onAtTopChange?.(atTop, details)
      }}
      onAtBottomChange={(atBottom, details) => {
        syncVisibility()
        onAtBottomChange?.(atBottom, details)
      }}
      {...props}
      {...styleProps(messageScroller.root, sx)}
    />
  )
}

/** The frame: inside a provider, or its own when it has none. */
function MessageScroller(props: Own<typeof MessageScrollerPrimitive.Root>) {
  const context = React.useContext(MessageScrollerContext)
  if (!context)
    return (
      <MessageScrollerProvider>
        <MessageScrollerRoot {...props} />
      </MessageScrollerProvider>
    )
  return <MessageScrollerRoot {...props} />
}

function MessageScrollerViewport({
  sx,
  ref,
  onScroll,
  preserveScrollOnPrepend = true,
  ...props
}: Own<typeof MessageScrollerPrimitive.Viewport> & {
  preserveScrollOnPrepend?: boolean
}) {
  const { viewport, setViewport, setKeepPlace, syncVisibility } =
    useMessageScrollerContext("MessageScrollerViewport")
  React.useLayoutEffect(() => {
    setKeepPlace(preserveScrollOnPrepend)
  }, [preserveScrollOnPrepend, setKeepPlace])

  // A message that grows or is added moves what is in view without a scroll.
  React.useEffect(() => {
    const element = viewport.current
    if (!element || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(syncVisibility)
    observer.observe(element)
    const content = element.firstElementChild
    if (content) observer.observe(content)
    return () => observer.disconnect()
  }, [viewport, syncVisibility])

  const setRef = React.useCallback(
    (element: HTMLDivElement | null) => {
      setViewport(element)
      if (typeof ref === "function") ref(element)
      else if (ref) ref.current = element
    },
    [ref, setViewport]
  )

  return (
    <MessageScrollerPrimitive.Viewport
      data-slot="message-scroller-viewport"
      ref={setRef}
      onScroll={(event) => {
        syncVisibility()
        onScroll?.(event)
      }}
      {...props}
      {...styleProps(messageScroller.viewport, sx)}
    />
  )
}

function MessageScrollerContent({
  sx,
  ...props
}: Own<typeof MessageScrollerPrimitive.Content>) {
  return (
    <MessageScrollerPrimitive.Content
      data-slot="message-scroller-content"
      {...props}
      {...styleProps(messageScroller.content, sx)}
    />
  )
}

/**
 * A message: `messageId` is the primitive's `value` and `scrollAnchor` its `anchor`. It writes
 * upstream's `data-message-id` and `data-scroll-anchor`, which the visibility hook reads.
 */
function MessageScrollerItem({
  sx,
  messageId,
  scrollAnchor = false,
  ...props
}: Omit<Own<typeof MessageScrollerPrimitive.Item>, "value" | "anchor"> & {
  messageId?: string
  scrollAnchor?: boolean
}) {
  return (
    <MessageScrollerPrimitive.Item
      data-slot="message-scroller-item"
      data-message-id={messageId}
      data-scroll-anchor={scrollAnchor ? "true" : "false"}
      value={messageId}
      anchor={scrollAnchor}
      {...props}
      {...styleProps(messageScroller.item, sx)}
    />
  )
}

type ButtonRenderState = {
  active: boolean
  direction: MessageScrollerButtonDirection
}

/**
 * The part draws as a Button, which takes the part's style in its own `sx`: a Button rendered by
 * the part keeps its own class over the part's. It writes upstream's `data-direction` (`start`
 * or `end`) and `data-active` (`"true"` or `"false"`), which the style reads, over the
 * primitive's own (`top` or `bottom`, present or absent).
 */
function MessageScrollerButton({
  direction = "end",
  sx,
  children,
  render,
  variant = "secondary",
  size = "icon-sm",
  // The primitive's button scrolls as it does, with no behaviour to choose (PF-112).
  behavior: _behavior,
  ...props
}: Omit<Own<typeof MessageScrollerPrimitive.Button>, "direction" | "render"> &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size"> & {
    direction?: MessageScrollerButtonDirection
    behavior?: ScrollBehavior
    render?:
      | React.ReactElement<Record<string, unknown>>
      | ((
          props: Record<string, unknown>,
          state: ButtonRenderState
        ) => React.ReactElement)
  }) {
  return (
    <MessageScrollerPrimitive.Button
      data-slot="message-scroller-button"
      data-variant={variant}
      data-size={size}
      direction={direction === "start" ? "top" : "bottom"}
      render={(partProps, state) => {
        const active = state.active === true
        const merged = {
          ...partProps,
          "data-direction": direction,
          "data-active": active ? "true" : "false",
        }
        if (typeof render === "function")
          return render(merged, { active, direction })
        if (render)
          return React.cloneElement(render, {
            ...merged,
            ...render.props,
            children: render.props.children ?? merged.children,
          })
        return (
          <Button
            variant={variant}
            size={size}
            {...merged}
            sx={[messageScroller.button, sx]}
          />
        )
      }}
      {...props}
    >
      {children ?? (
        <>
          <IconPlaceholder
            lucide="ArrowDownIcon"
            tabler="IconArrowDown"
            hugeicons="ArrowDown02Icon"
            phosphor="ArrowDownIcon"
            remixicon="RiArrowDownLine"
          />
          <span sx={visuallyHidden}>
            {direction === "end" ? "Scroll to end" : "Scroll to start"}
          </span>
        </>
      )}
    </MessageScrollerPrimitive.Button>
  )
}

export {
  MessageScrollerProvider,
  MessageScroller,
  MessageScrollerViewport,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerButton,
  useMessageScroller,
  useMessageScrollerScrollable,
  useMessageScrollerVisibility,
}
export type {
  MessageScrollerDefaultScrollPosition,
  MessageScrollerScrollAlign,
  MessageScrollerScrollOptions,
  MessageScrollerScrollable,
  MessageScrollerVisibilityState,
}
