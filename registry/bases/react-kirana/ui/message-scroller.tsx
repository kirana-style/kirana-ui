"use client"

import * as React from "react"
import type {
  MessageScrollerActions,
  MessageScrollerInitial,
  MessageScrollerItemScrollOptions,
} from "@kirana-ui/react"
import { MessageScroller as MessageScrollerPrimitive } from "@kirana-ui/react/message-scroller"
import { props as styleProps } from "@kirana-style/core"

import { Button } from "./button"
import { IconPlaceholder } from "../../../icons/icon-placeholder"
import { useLabels } from "../../../lib/labels-provider"
import type { Sx } from "../../../lib/sx"
import { messageScroller } from "../../../styles/message-scroller.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"

/*
 * The registry's Message Scroller keeps shadcn/ui's API (a provider, its three hooks, `messageId`
 * and `scrollAnchor`, `start` and `end`) over Kirana Primitives' message scroller, whose root takes
 * what shadcn/ui's provider takes: `autoScroll` is `follow`, `defaultScrollPosition` is `initial`,
 * `scrollEdgeThreshold` is `threshold`, `scrollPreviousItemPeek` is `peek`, and the viewport's
 * `preserveScrollOnPrepend` is the root's `keepPlace`. The provider holds what the hooks read
 * (the root's actions, and what it says of where the reader is), so a component beside the
 * scroller (a status bar, an outline) reads it as upstream's does.
 */

type Own<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  "className"
> & { sx?: Sx | undefined }

type MessageScrollerDefaultScrollPosition = "start" | "end" | "last-anchor"
type MessageScrollerButtonDirection = "start" | "end"
type MessageScrollerScrollAlign = "start" | "center" | "end" | "nearest"

/** shadcn/ui's scroll options: `align` is the primitive's `block`, the others its own. */
type MessageScrollerScrollOptions = {
  align?: MessageScrollerScrollAlign | undefined
  behavior?: ScrollBehavior | undefined
  scrollMargin?: number | undefined
}

type MessageScrollerScrollable = { start: boolean; end: boolean }

type MessageScrollerVisibilityState = {
  currentAnchorId: string | null
  visibleMessageIds: string[]
}

type MessageScrollerProviderProps = {
  children?: React.ReactNode | undefined
  autoScroll?: boolean | undefined
  defaultScrollPosition?: MessageScrollerDefaultScrollPosition | undefined
  scrollEdgeThreshold?: number | undefined
  scrollPreviousItemPeek?: number | undefined
  scrollMargin?: number | undefined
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
  scrollable: ReturnType<typeof createStore<MessageScrollerScrollable>>
  visibility: ReturnType<typeof createStore<MessageScrollerVisibilityState>>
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

/** The primitive's options for a jump to an item, from shadcn/ui's. */
function itemOptions({
  align,
  ...options
}: MessageScrollerScrollOptions = {}): MessageScrollerItemScrollOptions {
  return align === undefined ? options : { ...options, block: align }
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
      scrollable,
      visibility,
    }),
    [
      autoScroll,
      defaultScrollPosition,
      scrollEdgeThreshold,
      scrollPreviousItemPeek,
      scrollMargin,
      keepPlace,
      scrollable,
      visibility,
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

/** The messages in view, and the anchored turn the reader is in, as the root says them. */
function useMessageScrollerVisibility(): MessageScrollerVisibilityState {
  const { visibility } = useMessageScrollerContext(
    "useMessageScrollerVisibility"
  )
  return React.useSyncExternalStore(
    visibility.subscribe,
    visibility.get,
    visibility.get
  )
}

function MessageScrollerRoot({
  sx,
  ref,
  onCurrentItemChange,
  onItemsInViewChange,
  ...props
}: Own<typeof MessageScrollerPrimitive.Root>) {
  const context = useMessageScrollerContext("MessageScroller")
  const { scrollable, visibility } = context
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
      onCurrentItemChange={(currentAnchorId, details) => {
        visibility.set({ ...visibility.get(), currentAnchorId })
        onCurrentItemChange?.(currentAnchorId, details)
      }}
      onItemsInViewChange={(values, details) => {
        visibility.set({ ...visibility.get(), visibleMessageIds: [...values] })
        onItemsInViewChange?.(values, details)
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
  preserveScrollOnPrepend = true,
  ...props
}: Own<typeof MessageScrollerPrimitive.Viewport> & {
  preserveScrollOnPrepend?: boolean | undefined
}) {
  const { setKeepPlace } = useMessageScrollerContext("MessageScrollerViewport")
  const labels = useLabels("messageScroller")
  React.useLayoutEffect(() => {
    setKeepPlace(preserveScrollOnPrepend)
  }, [preserveScrollOnPrepend, setKeepPlace])

  return (
    <MessageScrollerPrimitive.Viewport
      data-slot="message-scroller-viewport"
      aria-label={labels.label}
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
 * upstream's `data-message-id` and `data-scroll-anchor` beside the primitive's own.
 */
function MessageScrollerItem({
  sx,
  messageId,
  scrollAnchor = false,
  ...props
}: Omit<Own<typeof MessageScrollerPrimitive.Item>, "value" | "anchor"> & {
  messageId?: string | undefined
  scrollAnchor?: boolean | undefined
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
  label,
  ...props
}: Omit<Own<typeof MessageScrollerPrimitive.Button>, "direction" | "render"> &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size"> & {
    direction?: MessageScrollerButtonDirection | undefined
    render?:
      | React.ReactElement<Record<string, unknown>>
      | ((
          props: Record<string, unknown>,
          state: ButtonRenderState
        ) => React.ReactElement)
      | undefined
    /** The button's hidden name, by its direction: "Scroll to end" or "Scroll to start". */
    label?: string | undefined
  }) {
  const labels = useLabels("messageScroller")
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
            {label ??
              (direction === "end" ? labels.scrollToEnd : labels.scrollToStart)}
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
