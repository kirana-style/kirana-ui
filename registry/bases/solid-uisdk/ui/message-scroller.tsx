import {
  createContext,
  createEffect,
  createSignal,
  omit,
  onSettled,
  useContext,
} from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import type {
  ChangeDetails,
  MessageScrollerActions,
  MessageScrollerInitial,
  MessageScrollerItemScrollOptions,
} from "@kirana-ui/solid"
import { MessageScroller as MessageScrollerPrimitive } from "@kirana-ui/solid/message-scroller"
import { applyRef } from "@solidjs/web"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"

import type { button } from "../../../styles/button.styles"
import { messageScroller } from "../../../styles/message-scroller.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import type { AsChild, AsChildProps } from "../../../lib/solid2/element"
import { withDefaults } from "../../../lib/solid2/with-defaults"
import { Button } from "./button"
import { IconPlaceholder } from "./icon-placeholder"
import { useLabels } from "../../../lib/solid2/labels-provider"

/*
 * The registry's Message Scroller keeps shadcn/ui's API (a provider, its three hooks, `messageId`
 * and `scrollAnchor`, `start` and `end`) over Kirana Primitives' message scroller, whose root takes
 * what shadcn/ui's provider takes: `autoScroll` is `follow`, `defaultScrollPosition` is `initial`,
 * `scrollEdgeThreshold` is `threshold`, `scrollPreviousItemPeek` is `peek`, and the viewport's
 * `preserveScrollOnPrepend` is the root's `keepPlace`. The provider holds what the hooks read
 * (the root's actions, and what it says of where the reader is), so a component beside the
 * scroller (a status bar, an outline) reads it as upstream's does.
 */

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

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

const NO_VISIBILITY: MessageScrollerVisibilityState = {
  currentAnchorId: null,
  visibleMessageIds: [],
}

const INITIAL: Record<
  MessageScrollerDefaultScrollPosition,
  MessageScrollerInitial
> = { start: "top", end: "bottom", "last-anchor": "last-anchor" }

type Context = {
  readonly follow: boolean
  readonly initial: MessageScrollerInitial
  readonly threshold: number
  readonly peek: number
  readonly scrollMargin: number
  readonly keepPlace: boolean
  setKeepPlace: (keepPlace: boolean) => void
  actions: { current: MessageScrollerActions | null }
  readonly scrollable: MessageScrollerScrollable
  setScrollable: (scrollable: MessageScrollerScrollable) => void
  readonly visibility: MessageScrollerVisibilityState
  setCurrentAnchorId: (currentAnchorId: string | null) => void
  setVisibleMessageIds: (visibleMessageIds: readonly string[]) => void
}

const MessageScrollerContext = createContext<Context | null>(null)

function useMessageScrollerContext(name: string) {
  const context = useContext(MessageScrollerContext)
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

const sameVisibility = (
  a: MessageScrollerVisibilityState,
  b: MessageScrollerVisibilityState
) =>
  a.currentAnchorId === b.currentAnchorId &&
  a.visibleMessageIds.length === b.visibleMessageIds.length &&
  a.visibleMessageIds.every((id, i) => id === b.visibleMessageIds[i])

/**
 * The scroller's options and what its hooks read. It draws no element: `autoScroll` follows what
 * is written while the newest message is in view, `defaultScrollPosition` is where it opens,
 * `scrollEdgeThreshold` how near an end counts as at it, `scrollPreviousItemPeek` how much of the
 * message before an anchored turn stays above it, and `scrollMargin` the space kept above an item
 * brought to the top.
 */
function MessageScrollerProvider(props: {
  autoScroll?: boolean | undefined
  defaultScrollPosition?: MessageScrollerDefaultScrollPosition | undefined
  scrollEdgeThreshold?: number | undefined
  scrollPreviousItemPeek?: number | undefined
  scrollMargin?: number | undefined
  children?: JSX.Element | undefined
}) {
  const local = withDefaults(
    {
      autoScroll: false,
      defaultScrollPosition: "end",
      scrollEdgeThreshold: 8,
      scrollPreviousItemPeek: 64,
      scrollMargin: 0,
    } as const,
    props
  )
  const [keepPlace, setKeepPlace] = createSignal(true)
  const [scrollable, setScrollableSignal] =
    createSignal<MessageScrollerScrollable>(
      { start: false, end: false },
      { equals: (a, b) => a.start === b.start && a.end === b.end }
    )
  const [visibility, setVisibility] =
    createSignal<MessageScrollerVisibilityState>(NO_VISIBILITY, {
      equals: sameVisibility,
    })
  const actions: { current: MessageScrollerActions | null } = { current: null }

  const context: Context = {
    get follow() {
      return local.autoScroll
    },
    get initial() {
      return INITIAL[local.defaultScrollPosition]
    },
    get threshold() {
      return local.scrollEdgeThreshold
    },
    get peek() {
      return local.scrollPreviousItemPeek
    },
    get scrollMargin() {
      return local.scrollMargin
    },
    get keepPlace() {
      return keepPlace()
    },
    setKeepPlace: (value) => setKeepPlace(value),
    actions,
    get scrollable() {
      return scrollable()
    },
    setScrollable: (value) => setScrollableSignal(value),
    get visibility() {
      return visibility()
    },
    setCurrentAnchorId: (currentAnchorId) =>
      setVisibility((previous) => ({ ...previous, currentAnchorId })),
    setVisibleMessageIds: (visibleMessageIds) =>
      setVisibility((previous) => ({
        ...previous,
        visibleMessageIds: [...visibleMessageIds],
      })),
  }

  return (
    <MessageScrollerContext value={context}>
      {local.children}
    </MessageScrollerContext>
  )
}

/** Moves the scroller from a component inside its provider, as upstream's hook does. */
function useMessageScroller() {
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
 * Whether there is more to scroll to above (`start`) and below (`end`): a reactive object, each
 * field read where it is used (`scrollable.end`), as props are; destructured, it stops following.
 */
function useMessageScrollerScrollable(): Readonly<MessageScrollerScrollable> {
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
 * The messages in view, and the anchored turn the reader is in, as the root says them: a reactive
 * object, each field read where it is used.
 */
function useMessageScrollerVisibility(): Readonly<MessageScrollerVisibilityState> {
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

type RootProps = {
  onCurrentItemChange?:
    | ((value: string | null, details: ChangeDetails) => void)
    | undefined
  onItemsInViewChange?:
    | ((values: readonly string[], details: ChangeDetails) => void)
    | undefined
  class?: string | undefined
  sx?: Sx | undefined
  ref?: JSX.Ref<HTMLDivElement> | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}

function MessageScrollerRoot(props: RootProps) {
  const context = useMessageScrollerContext("MessageScroller")
  const rest = omit(
    props,
    "onCurrentItemChange",
    "onItemsInViewChange",
    "class",
    "sx",
    "ref",
    "children"
  )
  let root: HTMLElement | undefined

  // The root's `data-at-top` and `data-at-bottom` are what the scrollable hook reads.
  onSettled(() => {
    const element = root
    if (!element) return
    const read = () => {
      context.setScrollable({
        start: !element.hasAttribute("data-at-top"),
        end: !element.hasAttribute("data-at-bottom"),
      })
    }
    read()
    const observer = new MutationObserver(read)
    observer.observe(element, {
      attributes: true,
      attributeFilter: ["data-at-top", "data-at-bottom"],
    })
    return () => observer.disconnect()
  })

  return (
    <MessageScrollerPrimitive.Root
      data-slot="message-scroller"
      initial={context.initial}
      threshold={context.threshold}
      follow={context.follow}
      peek={context.peek}
      scrollMargin={context.scrollMargin}
      keepPlace={context.keepPlace}
      actionsRef={context.actions}
      onCurrentItemChange={(value, details) => {
        context.setCurrentAnchorId(value)
        props.onCurrentItemChange?.(value, details)
      }}
      onItemsInViewChange={(values, details) => {
        context.setVisibleMessageIds(values)
        props.onItemsInViewChange?.(values, details)
      }}
      {...rest}
      {...styleProps(props.class, messageScroller.root, props.sx)}
      // Read as the element arrives, never while the part renders: an array built in the body
      // reads the caller's ref untracked (Solid 2's `STRICT_READ_UNTRACKED`). `applyRef`'s type
      // takes only callbacks.
      ref={(element: HTMLElement) => {
        root = element
        applyRef([props.ref] as ((element: HTMLElement) => void)[], element)
      }}
    >
      {props.children}
    </MessageScrollerPrimitive.Root>
  )
}

/** The frame: inside a provider, or its own when it has none. */
function MessageScroller(props: RootProps) {
  if (!useContext(MessageScrollerContext))
    return (
      <MessageScrollerProvider>
        <MessageScrollerRoot {...props} />
      </MessageScrollerProvider>
    )
  return <MessageScrollerRoot {...props} />
}

/**
 * What scrolls, a region named from the labels provider ("Messages") unless given an `aria-label`.
 * `preserveScrollOnPrepend` (default `true`) keeps the reader's place when messages are put above
 * (the root's `keepPlace`).
 */
function MessageScrollerViewport(props: {
  preserveScrollOnPrepend?: boolean | undefined
  class?: string | undefined
  sx?: Sx | undefined
  ref?: JSX.Ref<HTMLDivElement> | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults({ preserveScrollOnPrepend: true } as const, props)
  const rest = omit(
    local,
    "preserveScrollOnPrepend",
    "class",
    "sx",
    "ref",
    "children"
  )
  const context = useMessageScrollerContext("MessageScrollerViewport")
  const labels = useLabels("messageScroller")
  createEffect(
    () => local.preserveScrollOnPrepend,
    (keepPlace) => {
      context.setKeepPlace(keepPlace)
    }
  )

  return (
    <MessageScrollerPrimitive.Viewport
      data-slot="message-scroller-viewport"
      aria-label={labels().label}
      {...rest}
      {...styleProps(local.class, messageScroller.viewport, local.sx)}
      // Read as the element arrives, never while the part renders: an array built in the body
      // reads the caller's ref untracked (Solid 2's `STRICT_READ_UNTRACKED`). `applyRef`'s type
      // takes only callbacks.
      ref={(element: HTMLElement) => {
        applyRef([local.ref] as ((element: HTMLElement) => void)[], element)
      }}
    >
      {local.children}
    </MessageScrollerPrimitive.Viewport>
  )
}

/**
 * The messages, a log. `aria-busy`, while a reply is being written, is written out as `"true"` or
 * `"false"` however it is given: Solid 2 writes a `true` attribute empty, which ARIA reads as not
 * busy, and leaves a `false` one out.
 */
function MessageScrollerContent(props: {
  "aria-busy"?: boolean | "true" | "false" | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "aria-busy", "class", "sx", "children")
  const busy = () => {
    const given = props["aria-busy"]
    if (given === undefined) return undefined
    return given === true || given === "true" ? "true" : "false"
  }
  return (
    <MessageScrollerPrimitive.Content
      data-slot="message-scroller-content"
      aria-busy={busy()}
      {...rest}
      {...styleProps(props.class, messageScroller.content, props.sx)}
    >
      {props.children}
    </MessageScrollerPrimitive.Content>
  )
}

/**
 * A message: `messageId` is the primitive's `value` and `scrollAnchor` its `anchor`. It writes
 * upstream's `data-message-id` and `data-scroll-anchor` beside the primitive's own.
 */
function MessageScrollerItem(props: {
  messageId?: string | undefined
  scrollAnchor?: boolean | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(
    props,
    "messageId",
    "scrollAnchor",
    "class",
    "sx",
    "children"
  )
  return (
    <MessageScrollerPrimitive.Item
      data-slot="message-scroller-item"
      data-message-id={props.messageId}
      data-scroll-anchor={props.scrollAnchor ? "true" : "false"}
      value={props.messageId}
      anchor={props.scrollAnchor ?? false}
      {...rest}
      {...styleProps(props.class, messageScroller.item, props.sx)}
    >
      {props.children}
    </MessageScrollerPrimitive.Item>
  )
}

/**
 * Goes to the newest message (`direction` `"end"`) or the first (`"start"`), drawn as a Button that
 * slides in while there is more to scroll its way. It keeps the primitive's own `data-active`
 * (present or absent) and `data-direction` (`bottom` or `top`), which the style reads. Its default
 * content is an arrow and a label for assistive technology. `asChild` draws the caller's element.
 */
function MessageScrollerButton(props: {
  /** The button's hidden name, by its direction: "Scroll to end" or "Scroll to start". */
  label?: string | undefined
  direction?: MessageScrollerButtonDirection | undefined
  variant?: ButtonVariants["variant"] | undefined
  size?: ButtonVariants["size"] | undefined
  // How it gets there, passed on to the primitive's button.
  behavior?: ScrollBehavior | undefined
  asChild?: AsChild<"button"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults(
    { direction: "end", variant: "secondary", size: "icon-sm" } as const,
    props
  )
  const rest = omit(
    local,
    "label",
    "direction",
    "variant",
    "size",
    "asChild",
    "class",
    "sx",
    "children"
  )
  const labels = useLabels("messageScroller")
  const content = () =>
    local.children ?? (
      <>
        <IconPlaceholder
          lucide="ArrowDownIcon"
          tabler="IconArrowDown"
          hugeicons="ArrowDown02Icon"
          phosphor="ArrowDownIcon"
          remixicon="RiArrowDownLine"
        />
        <span sx={visuallyHidden}>
          {local.label ??
            (local.direction === "end"
              ? labels().scrollToEnd
              : labels().scrollToStart)}
        </span>
      </>
    )
  return (
    <MessageScrollerPrimitive.Button
      data-slot="message-scroller-button"
      data-variant={local.variant}
      data-size={local.size}
      direction={local.direction === "start" ? "top" : "bottom"}
      {...rest}
      render={(partProps) => {
        const asChild = local.asChild
        if (asChild)
          return asChild(
            (userProps) =>
              ({
                ...userProps,
                ...partProps(),
                children: content(),
              }) as AsChildProps
          )
        return (
          <Button
            {...partProps()}
            variant={local.variant}
            size={local.size}
            class={local.class}
            sx={[messageScroller.button, local.sx]}
          >
            {content()}
          </Button>
        )
      }}
    />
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
