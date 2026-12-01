import {
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  InjectionToken,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  signal,
} from "@angular/core"
import type { Signal } from "@angular/core"
import {
  KpMessageScroller,
  KpMessageScrollerButton,
  KpMessageScrollerContent,
  KpMessageScrollerItem,
  KpMessageScrollerViewport,
  hostInputs,
} from "@kirana-ui/angular"
import type {
  MessageScrollerActions,
  MessageScrollerInitial,
} from "@kirana-ui/angular"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"
import type { Sx } from "@kirana-style/core"

import { IconPlaceholder } from "../../../icons/angular"
import { button } from "../../../styles/button.styles"
import { messageScroller } from "../../../styles/message-scroller.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import { buttonLabels } from "./button"

/*
 * The registry's Message Scroller keeps shadcn/ui's API (a provider, its three hooks, `messageId`
 * and `scrollAnchor`, `start` and `end`) over Kirana Primitives' message scroller, whose root takes
 * what shadcn/ui's provider takes: `autoScroll` is `follow`, `defaultScrollPosition` is `initial`,
 * `scrollEdgeThreshold` is `threshold`, `scrollPreviousItemPeek` is `peek`, and the viewport's
 * `preserveScrollOnPrepend` is the root's `keepPlace`. The provider holds what the hooks read, as
 * an injected `MessageScrollerState` (the base's other shared state is held the same way, an
 * injection token its root provides), so a component beside the scroller (a status bar, an
 * outline) reads it as upstream's does.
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

type MessageScrollerOptions = {
  follow: boolean
  initial: MessageScrollerInitial
  threshold: number
  peek: number
  scrollMargin: number
}

const INITIAL: Record<
  MessageScrollerDefaultScrollPosition,
  MessageScrollerInitial
> = { start: "top", end: "bottom", "last-anchor": "last-anchor" }

const DEFAULTS: MessageScrollerOptions = {
  follow: false,
  initial: "bottom",
  threshold: 8,
  peek: 64,
  scrollMargin: 0,
}

const NO_VISIBILITY: MessageScrollerVisibilityState = {
  currentAnchorId: null,
  visibleMessageIds: [],
}

/**
 * Which messages are in view and which anchored turn is at the top: the primitive does not say
 * (PF-111), so the state reads the items' boxes against the viewport, below `scrollMargin` and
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
    const id = item.dataset["messageId"]
    if (!id) continue
    const rect = item.getBoundingClientRect()
    if (rect.bottom > line && rect.top < box.bottom) visibleMessageIds.push(id)
    if (item.dataset["scrollAnchor"] === "true" && rect.top <= line + 0.5)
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

/** One scroller's options, its actions and what its hooks read. */
class MessageScrollerState {
  constructor(
    readonly options: () => MessageScrollerOptions = () => DEFAULTS
  ) {}

  /** The viewport's `preserveScrollOnPrepend`, which the root gives as `keepPlace`. */
  readonly keepPlace = signal(true)
  /** What the root's `actionsRef` is filled with. */
  readonly actions: { current: MessageScrollerActions | null } = {
    current: null,
  }
  readonly scrollable = signal<MessageScrollerScrollable>(
    { start: false, end: false },
    { equal: (a, b) => a.start === b.start && a.end === b.end }
  )
  readonly visibility = signal<MessageScrollerVisibilityState>(NO_VISIBILITY, {
    equal: sameVisibility,
  })
  viewport: HTMLElement | null = null
  #readers = 0
  #frame = 0

  /** Reads the visibility on the next frame, while something reads it. */
  syncVisibility() {
    if (this.#readers === 0 || this.#frame) return
    this.#frame = requestAnimationFrame(() => {
      this.#frame = 0
      const { scrollMargin, peek } = this.options()
      this.visibility.set(
        this.viewport
          ? readVisibility(this.viewport, scrollMargin + peek)
          : NO_VISIBILITY
      )
    })
  }

  /** Counts a reader of the visibility; the returned function lets it go. */
  observeVisibility() {
    this.#readers++
    this.syncVisibility()
    return () => {
      this.#readers--
      if (this.#readers === 0 && this.#frame) {
        cancelAnimationFrame(this.#frame)
        this.#frame = 0
      }
    }
  }
}

const MESSAGE_SCROLLER = new InjectionToken<MessageScrollerState>(
  "kui message scroller"
)

function useMessageScrollerState(name: string) {
  const state = inject(MESSAGE_SCROLLER, { optional: true })
  if (!state)
    throw new Error(`${name} must be used within a MessageScrollerProvider.`)
  return state
}

/**
 * The scroller's options, read by the `kuiMessageScroller` inside it and by the hooks:
 * `<ng-container kuiMessageScrollerProvider [autoScroll]="true">`, drawing no element.
 * `defaultScrollPosition` is where it opens (the newest message, `"end"`, the first, `"start"`,
 * or the last anchored turn, `"last-anchor"`), `scrollEdgeThreshold` how near an end, in pixels,
 * counts as at it, `scrollPreviousItemPeek` how much of the message before an anchored turn stays
 * above it, and `scrollMargin` the space kept above an item brought to the top. Through its
 * `exportAs` (`#scroller="kuiMessageScrollerProvider"`) a template reaches what the hooks give:
 * `scrollToEnd()`, `scrollToStart()`, `scrollToMessage(id)` and `scrollable()`.
 */
@Directive({
  selector: "[kuiMessageScrollerProvider]",
  exportAs: "kuiMessageScrollerProvider",
  providers: [
    {
      provide: MESSAGE_SCROLLER,
      useFactory: () => inject(MessageScrollerProvider).state,
    },
  ],
})
class MessageScrollerProvider {
  readonly autoScroll = input(false, { transform: booleanAttribute })
  readonly defaultScrollPosition =
    input<MessageScrollerDefaultScrollPosition>("end")
  readonly scrollEdgeThreshold = input(8, { transform: numberAttribute })
  readonly scrollPreviousItemPeek = input(64, { transform: numberAttribute })
  readonly scrollMargin = input(0, { transform: numberAttribute })

  readonly state = new MessageScrollerState(() => ({
    follow: this.autoScroll(),
    initial: INITIAL[this.defaultScrollPosition()],
    threshold: this.scrollEdgeThreshold(),
    peek: this.scrollPreviousItemPeek(),
    scrollMargin: this.scrollMargin(),
  }))
  readonly #moves = scrollTo(this.state)
  readonly scrollToEnd = this.#moves.scrollToEnd
  readonly scrollToStart = this.#moves.scrollToStart
  readonly scrollToMessage = this.#moves.scrollToMessage
  readonly scrollable = this.state.scrollable.asReadonly()
}

function scrollTo(state: MessageScrollerState) {
  const { actions } = state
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

/** Moves the scroller from a component inside its provider, as upstream's hook does. */
function useMessageScroller() {
  return scrollTo(useMessageScrollerState("useMessageScroller"))
}

/** Whether there is more to scroll to above (`start`) and below (`end`), as a signal. */
function useMessageScrollerScrollable(): Signal<MessageScrollerScrollable> {
  return useMessageScrollerState(
    "useMessageScrollerScrollable"
  ).scrollable.asReadonly()
}

/**
 * The messages in view, and the anchored turn at the top of it (PF-111), as a signal: read
 * while the component that called it is in the page.
 */
function useMessageScrollerVisibility(): Signal<MessageScrollerVisibilityState> {
  const state = useMessageScrollerState("useMessageScrollerVisibility")
  inject(DestroyRef).onDestroy(state.observeVisibility())
  return state.visibility.asReadonly()
}

/**
 * What holds the conversation and its button: `<div kuiMessageScroller>`, inside a provider or
 * with its own when it has none.
 */
@Directive({
  selector: "[kuiMessageScroller]",
  providers: [
    provideSxPart(),
    {
      provide: MESSAGE_SCROLLER,
      useFactory: () =>
        inject(MESSAGE_SCROLLER, { optional: true, skipSelf: true }) ??
        new MessageScrollerState(),
    },
  ],
  hostDirectives: [KpMessageScroller],
  host: {
    "data-slot": "message-scroller",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class MessageScroller {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(messageScroller.root, this.sx())
  )

  constructor() {
    const state = inject(MESSAGE_SCROLLER)
    const root = inject(KpMessageScroller, { self: true })
    hostInputs(KpMessageScroller, {
      initial: () => state.options().initial,
      threshold: () => state.options().threshold,
      follow: () => state.options().follow,
      peek: () => state.options().peek,
      scrollMargin: () => state.options().scrollMargin,
      keepPlace: state.keepPlace,
      actionsRef: () => state.actions,
    })
    // The root's `atTop` and `atBottom` are what the scrollable hook reads.
    effect(() => {
      const { atTop, atBottom } = root.state()
      state.scrollable.set({ start: !atTop, end: !atBottom })
      state.syncVisibility()
    })
  }
}

/**
 * What scrolls. `preserveScrollOnPrepend` (true unless told) keeps the reader's place when
 * messages are put above, the root's `keepPlace`.
 */
@Directive({
  selector: "[kuiMessageScrollerViewport]",
  providers: [provideSxPart()],
  hostDirectives: [KpMessageScrollerViewport],
  host: {
    "data-slot": "message-scroller-viewport",
    "[class]": "part().class",
    "[style]": "part().style",
    "(scroll)": "state.syncVisibility()",
  },
})
class MessageScrollerViewport {
  readonly preserveScrollOnPrepend = input(true, {
    transform: booleanAttribute,
  })
  readonly sx = input<SxInput>()
  protected readonly state = inject(MESSAGE_SCROLLER)
  protected readonly part = computed(() =>
    partSx(messageScroller.viewport, this.sx())
  )

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
    const state = this.state
    state.viewport = element
    effect(() => state.keepPlace.set(this.preserveScrollOnPrepend()))
    // A message that grows or is added moves what is in view without a scroll.
    let observer: ResizeObserver | undefined
    afterNextRender(() => {
      if (typeof ResizeObserver === "undefined") return
      observer = new ResizeObserver(() => state.syncVisibility())
      observer.observe(element)
      const content = element.firstElementChild
      if (content) observer.observe(content)
    })
    inject(DestroyRef).onDestroy(() => {
      observer?.disconnect()
      if (state.viewport === element) state.viewport = null
    })
  }
}

/** The messages: what grows as one is written. */
@Directive({
  selector: "[kuiMessageScrollerContent]",
  providers: [provideSxPart()],
  hostDirectives: [KpMessageScrollerContent],
  host: {
    "data-slot": "message-scroller-content",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class MessageScrollerContent {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(messageScroller.content, this.sx())
  )
}

/** What a component hosting the item gives it in place of its inputs. */
type MessageScrollerItemGiven = {
  messageId?: () => string | undefined
  scrollAnchor?: () => boolean
  sx?: () => Sx
}

/**
 * A message: `messageId` is the primitive's `value` and `scrollAnchor` its `anchor`. It writes
 * upstream's `data-message-id` and `data-scroll-anchor`, which the visibility hook reads. A
 * component that is an item (`hostDirectives: [MessageScrollerItem]`, as Message Animated is)
 * gives its values with `inject(MessageScrollerItem, { self: true }).bind({ … })`.
 */
@Directive({
  selector: "[kuiMessageScrollerItem]",
  providers: [provideSxPart()],
  hostDirectives: [KpMessageScrollerItem],
  host: {
    "data-slot": "message-scroller-item",
    "[attr.data-message-id]": "id() ?? null",
    "[attr.data-scroll-anchor]": "anchor() ? 'true' : 'false'",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class MessageScrollerItem {
  readonly messageId = input<string>()
  readonly scrollAnchor = input(false, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  readonly #given = signal<MessageScrollerItemGiven>({})
  protected readonly id = computed(
    () => this.#given().messageId?.() ?? this.messageId()
  )
  protected readonly anchor = computed(
    () => this.#given().scrollAnchor?.() ?? this.scrollAnchor()
  )
  protected readonly part = computed(() =>
    partSx([messageScroller.item, this.#given().sx?.()], this.sx())
  )

  constructor() {
    hostInputs(KpMessageScrollerItem, { value: this.id, anchor: this.anchor })
  }

  /** Gives the item's values from the component that hosts it. */
  bind(given: MessageScrollerItemGiven) {
    this.#given.set(given)
  }
}

/**
 * Goes to the newest message (`direction` `"end"`, the primitive's `bottom`) or to the first
 * (`"start"`, its `top`): `<button kuiMessageScrollerButton>`, a Button that slides in while
 * there is more that way. The primitive writes its own `data-direction` (`top` or `bottom`) and
 * `data-active` (present or absent), which the style reads. Its default content, when it is given
 * none, is an arrow and a label for assistive technology.
 */
@Component({
  selector: "button[kuiMessageScrollerButton]",
  imports: [IconPlaceholder, SxDirective],
  providers: [provideSxPart()],
  hostDirectives: [KpMessageScrollerButton],
  host: {
    "data-slot": "message-scroller-button",
    "[attr.data-variant]": "variant()",
    "[attr.data-size]": "size()",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <ng-content>
      <svg
        iconPlaceholder
        lucide="ArrowDownIcon"
        tabler="IconArrowDown"
        hugeicons="ArrowDown02Icon"
        phosphor="ArrowDownIcon"
        remixicon="RiArrowDownLine"
      ></svg>
      <span [sx]="hidden">{{
        direction() === "end" ? "Scroll to end" : "Scroll to start"
      }}</span>
    </ng-content>
  `,
})
class MessageScrollerButton {
  readonly direction = input<MessageScrollerButtonDirection>("end")
  readonly variant = input<ButtonVariants["variant"]>("secondary")
  readonly size = input<ButtonVariants["size"]>("icon-sm")
  // The primitive's button scrolls as it does, with no behaviour to choose (PF-112).
  readonly behavior = input<ScrollBehavior>()
  readonly sx = input<SxInput>()
  protected readonly hidden = visuallyHidden
  protected readonly part = computed(() =>
    partSx(
      [
        button({ variant: this.variant(), size: this.size() }),
        messageScroller.button,
      ],
      this.sx()
    )
  )

  constructor() {
    hostInputs(KpMessageScrollerButton, {
      direction: () => (this.direction() === "start" ? "top" : "bottom"),
    })
    buttonLabels()
  }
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
