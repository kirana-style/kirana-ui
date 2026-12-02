import {
  createContext,
  createEffect,
  createSignal,
  omit,
  onCleanup,
  onSettled,
  useContext,
} from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import type {
  MessageScrollerActions,
  MessageScrollerInitial,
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

/*
 * The registry's Message Scroller keeps shadcn/ui's API (a provider, its three hooks, `messageId`
 * and `scrollAnchor`, `start` and `end`) over Kirana Primitives' message scroller, whose root takes
 * what shadcn/ui's provider takes: `autoScroll` is `follow`, `defaultScrollPosition` is `initial`,
 * `scrollEdgeThreshold` is `threshold`, `scrollPreviousItemPeek` is `peek`, and the viewport's
 * `preserveScrollOnPrepend` is the root's `keepPlace`. The provider holds what the hooks read,
 * so a component beside the scroller (a status bar, an outline) reads it as upstream's does.
 */

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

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
  setViewport: (element: HTMLElement | undefined) => void
  readonly scrollable: MessageScrollerScrollable
  setScrollable: (scrollable: MessageScrollerScrollable) => void
  readonly visibility: MessageScrollerVisibilityState
  /** Counts a reader of the visibility for as long as its owner lives. */
  observeVisibility: () => void
  syncVisibility: () => void
}

const MessageScrollerContext = createContext<Context | null>(null)

function useMessageScrollerContext(name: string) {
  const context = useContext(MessageScrollerContext)
  if (!context)
    throw new Error(`${name} must be used within a MessageScrollerProvider.`)
  return context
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

/**
 * The scroller's options and what its hooks read. It draws no element: `autoScroll` follows what
 * is written while the newest message is in view, `defaultScrollPosition` is where it opens,
 * `scrollEdgeThreshold` how near an end counts as at it, `scrollPreviousItemPeek` how much of the
 * message before an anchored turn stays above it, and `scrollMargin` the space kept above an item
 * brought to the top.
 */
function MessageScrollerProvider(props: {
  autoScroll?: boolean
  defaultScrollPosition?: MessageScrollerDefaultScrollPosition
  scrollEdgeThreshold?: number
  scrollPreviousItemPeek?: number
  scrollMargin?: number
  children?: JSX.Element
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
  let viewport: HTMLElement | undefined
  let readers = 0
  let frame = 0

  const syncVisibility = () => {
    if (readers === 0 || frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      setVisibility(
        viewport
          ? readVisibility(
              viewport,
              local.scrollMargin + local.scrollPreviousItemPeek
            )
          : NO_VISIBILITY
      )
    })
  }
  onCleanup(() => cancelAnimationFrame(frame))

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
    setViewport: (element) => {
      viewport = element
      syncVisibility()
    },
    get scrollable() {
      return scrollable()
    },
    setScrollable: (value) => setScrollableSignal(value),
    get visibility() {
      return visibility()
    },
    observeVisibility: () => {
      readers += 1
      onCleanup(() => {
        readers -= 1
      })
      syncVisibility()
    },
    syncVisibility,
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
 * The messages in view, and the anchored turn at the top of it (PF-111): a reactive object, each
 * field read where it is used, measured only while a component reads it.
 */
function useMessageScrollerVisibility(): Readonly<MessageScrollerVisibilityState> {
  const context = useMessageScrollerContext("useMessageScrollerVisibility")
  context.observeVisibility()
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
  class?: string
  sx?: Sx
  ref?: JSX.Ref<HTMLDivElement>
  children?: JSX.Element
  [attribute: string]: unknown
}

function MessageScrollerRoot(props: RootProps) {
  const context = useMessageScrollerContext("MessageScroller")
  const rest = omit(props, "class", "sx", "ref", "children")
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
      context.syncVisibility()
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
      {...rest}
      {...styleProps(props.class, messageScroller.root, props.sx)}
      // Read as the element arrives, never while the part renders: an array built in the body
      // reads the caller's ref untracked (Solid 2's `STRICT_READ_UNTRACKED`). `applyRef`'s type
      // takes only callbacks (LF-053).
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
 * What scrolls. `preserveScrollOnPrepend` (default `true`) keeps the reader's place when messages
 * are put above (the root's `keepPlace`).
 */
function MessageScrollerViewport(props: {
  preserveScrollOnPrepend?: boolean
  class?: string
  sx?: Sx
  ref?: JSX.Ref<HTMLDivElement>
  children?: JSX.Element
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
  createEffect(
    () => local.preserveScrollOnPrepend,
    (keepPlace) => {
      context.setKeepPlace(keepPlace)
    }
  )
  let viewport: HTMLElement | undefined

  // A scroll, or a message that grows or is added, moves what is in view.
  onSettled(() => {
    const element = viewport
    if (!element) return
    context.setViewport(element)
    const sync = context.syncVisibility
    element.addEventListener("scroll", sync, { passive: true })
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(sync)
    observer?.observe(element)
    const content = element.firstElementChild
    if (content) observer?.observe(content)
    return () => {
      element.removeEventListener("scroll", sync)
      observer?.disconnect()
      context.setViewport(undefined)
    }
  })

  return (
    <MessageScrollerPrimitive.Viewport
      data-slot="message-scroller-viewport"
      {...rest}
      {...styleProps(local.class, messageScroller.viewport, local.sx)}
      // Read as the element arrives, never while the part renders: an array built in the body
      // reads the caller's ref untracked (Solid 2's `STRICT_READ_UNTRACKED`). `applyRef`'s type
      // takes only callbacks (LF-053).
      ref={(element: HTMLElement) => {
        viewport = element
        applyRef([local.ref] as ((element: HTMLElement) => void)[], element)
      }}
    >
      {local.children}
    </MessageScrollerPrimitive.Viewport>
  )
}

function MessageScrollerContent(props: {
  class?: string
  sx?: Sx
  children?: JSX.Element
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <MessageScrollerPrimitive.Content
      data-slot="message-scroller-content"
      {...rest}
      {...styleProps(props.class, messageScroller.content, props.sx)}
    >
      {props.children}
    </MessageScrollerPrimitive.Content>
  )
}

/**
 * A message: `messageId` is the primitive's `value` and `scrollAnchor` its `anchor`. It writes
 * upstream's `data-message-id` and `data-scroll-anchor`, which the visibility hook reads.
 */
function MessageScrollerItem(props: {
  messageId?: string
  scrollAnchor?: boolean
  class?: string
  sx?: Sx
  children?: JSX.Element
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
  direction?: MessageScrollerButtonDirection
  variant?: ButtonVariants["variant"]
  size?: ButtonVariants["size"]
  // The primitive's button scrolls as it does, with no behaviour to choose (PF-112).
  behavior?: ScrollBehavior
  asChild?: AsChild<"button">
  class?: string
  sx?: Sx
  children?: JSX.Element
  [attribute: string]: unknown
}) {
  const local = withDefaults(
    { direction: "end", variant: "secondary", size: "icon-sm" } as const,
    props
  )
  const rest = omit(
    local,
    "direction",
    "variant",
    "size",
    "behavior",
    "asChild",
    "class",
    "sx",
    "children"
  )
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
          {local.direction === "end" ? "Scroll to end" : "Scroll to start"}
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
