import {
  Show,
  createComputed,
  createContext,
  createSignal,
  mergeProps,
  splitProps,
  useContext,
} from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import type { ChangeDetails } from "@kirana-ui/core"
import type {
  MessageScrollerActions,
  MessageScrollerInitial,
  MessageScrollerItemScrollOptions,
} from "@kirana-ui/core/message-scroller"
import type { PolymorphicProps } from "@ark-ui/solid"
import type { JSX } from "solid-js"
import type { Sx } from "@kirana-style/core"

import type { button } from "../../../styles/button.styles"
import { messageScroller } from "../../../styles/message-scroller.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import {
  MessageScrollerPartsContext,
  createMessageScrollerButton,
  createMessageScrollerItem,
  createMessageScrollerRoot,
  read,
  useMessageScrollerParts,
  usePart,
} from "../../../lib/solid/message-scroller"
import { Button } from "./button"
import { IconPlaceholder } from "./icon-placeholder"
import { useLabels } from "../../../lib/solid/labels-provider"

/*
 * The registry's Message Scroller keeps shadcn/ui's API (a provider, its three hooks, `messageId`
 * and `scrollAnchor`, `start` and `end`) over Kirana Primitives' message scroller, which Ark UI
 * has none of. Its Solid adapter is written for Solid 2, so the parts here draw their own elements
 * and put the framework-free controller's parts on them (`lib/solid/message-scroller.ts`). Its
 * root takes what shadcn/ui's provider takes: `autoScroll` is `follow`, `defaultScrollPosition` is
 * `initial`, `scrollEdgeThreshold` is `threshold`, `scrollPreviousItemPeek` is `peek`, and the
 * viewport's `preserveScrollOnPrepend` is the root's `keepPlace`. The provider holds what the hooks
 * read (the root's actions, and what it says of where the reader is), so a component beside the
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

/** A ref a caller gave a part, called with the part's element beside the part's own. */
type Ref<E extends HTMLElement> = E | ((element: E) => void)

function forward<E extends HTMLElement>(ref: Ref<E> | undefined, element: E) {
  if (typeof ref === "function") ref(element)
}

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
  const local = mergeProps(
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
    <MessageScrollerContext.Provider value={context}>
      {local.children}
    </MessageScrollerContext.Provider>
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
  ref?: Ref<HTMLDivElement> | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}

function MessageScrollerRoot(props: RootProps) {
  const context = useMessageScrollerContext("MessageScroller")
  const [local, rest] = splitProps(props, [
    "onCurrentItemChange",
    "onItemsInViewChange",
    "class",
    "sx",
    "ref",
    "children",
  ])
  const onCurrentItemChange = (
    value: string | null,
    details: ChangeDetails
  ) => {
    context.setCurrentAnchorId(value)
    local.onCurrentItemChange?.(value, details)
  }
  const onItemsInViewChange = (
    values: readonly string[],
    details: ChangeDetails
  ) => {
    context.setVisibleMessageIds(values)
    local.onItemsInViewChange?.(values, details)
  }
  const scroller = createMessageScrollerRoot(() => ({
    initial: context.initial,
    threshold: context.threshold,
    follow: context.follow,
    peek: context.peek,
    scrollMargin: context.scrollMargin,
    keepPlace: context.keepPlace,
    actionsRef: context.actions,
    onCurrentItemChange,
    onItemsInViewChange,
  }))
  // Where the reader is against each end, which the scrollable hook reads.
  const atTop = read(scroller.atTop)
  const atBottom = read(scroller.atBottom)
  createComputed(() =>
    context.setScrollable({ start: !atTop(), end: !atBottom() })
  )
  const attach = usePart(scroller.root)

  return (
    <MessageScrollerPartsContext.Provider value={scroller}>
      <div
        data-slot="message-scroller"
        {...rest}
        {...styleProps(local.class, messageScroller.root, local.sx)}
        ref={(element) => {
          attach(element)
          forward(local.ref, element)
        }}
      >
        {local.children}
      </div>
    </MessageScrollerPartsContext.Provider>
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
  ref?: Ref<HTMLDivElement> | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(
    mergeProps({ preserveScrollOnPrepend: true }, props),
    ["preserveScrollOnPrepend", "class", "sx", "ref", "children"]
  )
  const context = useMessageScrollerContext("MessageScrollerViewport")
  const scroller = useMessageScrollerParts("MessageScrollerViewport")
  createComputed(() => context.setKeepPlace(local.preserveScrollOnPrepend))
  const attach = usePart(scroller.viewport)
  const labels = useLabels("messageScroller")

  return (
    <div
      data-slot="message-scroller-viewport"
      aria-label={labels().label}
      {...rest}
      {...styleProps(local.class, messageScroller.viewport, local.sx)}
      ref={(element) => {
        attach(element)
        forward(local.ref, element)
      }}
    >
      {local.children}
    </div>
  )
}

function MessageScrollerContent(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["class", "sx", "children"])
  const scroller = useMessageScrollerParts("MessageScrollerContent")
  const attach = usePart(scroller.content)
  return (
    <div
      data-slot="message-scroller-content"
      {...rest}
      {...styleProps(local.class, messageScroller.content, local.sx)}
      ref={attach}
    >
      {local.children}
    </div>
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
  const [local, rest] = splitProps(props, [
    "messageId",
    "scrollAnchor",
    "class",
    "sx",
    "children",
  ])
  const scroller = useMessageScrollerParts("MessageScrollerItem")
  const attach = usePart(
    createMessageScrollerItem(scroller, () => ({
      value: local.messageId,
      anchor: local.scrollAnchor ?? false,
    }))
  )
  return (
    <div
      data-slot="message-scroller-item"
      data-message-id={local.messageId}
      data-scroll-anchor={local.scrollAnchor ? "true" : "false"}
      {...rest}
      {...styleProps(local.class, messageScroller.item, local.sx)}
      ref={attach}
    >
      {local.children}
    </div>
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
  asChild?: PolymorphicProps<"button">["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(
    mergeProps(
      { direction: "end", variant: "secondary", size: "icon-sm" } as const,
      props
    ),
    [
      "label",
      "direction",
      "variant",
      "size",
      "behavior",
      "asChild",
      "class",
      "sx",
      "children",
    ]
  )
  const scroller = useMessageScrollerParts("MessageScrollerButton")
  const attach = usePart(
    createMessageScrollerButton(scroller, () => ({
      direction: local.direction === "start" ? "top" : "bottom",
      behavior: local.behavior,
    }))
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
  const own = {
    "data-slot": "message-scroller-button",
    get "data-variant"() {
      return local.variant
    },
    get "data-size"() {
      return local.size
    },
  }
  return (
    <Show
      when={local.asChild}
      fallback={
        <Button
          {...own}
          {...rest}
          variant={local.variant}
          size={local.size}
          class={local.class}
          sx={[messageScroller.button, local.sx]}
          // The element the part goes on, drawn here as the Button's child: the Button keeps its
          // own `ref` (it labels its text) and passes on none of its caller's.
          asChild={(buttonProps) => (
            <button {...buttonProps()} ref={attach}>
              {content()}
            </button>
          )}
        />
      }
    >
      {(asChild) =>
        asChild()((userProps) => ({
          ...own,
          ...rest,
          ...userProps,
          ref: attach,
          children: content(),
        }))
      }
    </Show>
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
