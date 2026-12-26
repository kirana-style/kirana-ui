import { props as styleProps } from "@kirana-style/core"
import type { Sx } from "@kirana-style/core"
import type {
  CarouselActions,
  CarouselAutoplay,
  CarouselState,
} from "@kirana-ui/solid"
import { Carousel as CarouselPrimitive } from "@kirana-ui/solid/carousel"
import { createContext, createEffect, omit, useContext } from "solid-js"
import type { Accessor } from "solid-js"
import type { JSX } from "@solidjs/web"

import type { button } from "../../../styles/button.styles"
import { carousel } from "../../../styles/carousel.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import { Button } from "./button"
import { IconPlaceholder } from "./icon-placeholder"
import { withDefaults } from "../../../lib/solid2/with-defaults"
import { useLabels } from "../../../lib/solid2/labels-provider"

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

/**
 * The carousel's options: `align`, `loop` and `direction`. `autoplay` makes it play by itself;
 * `setApi` is given a `CarouselApi`.
 */
type CarouselOptions = {
  /**
   * Where a slide rests in the view, as its `scroll-snap-align`: Embla's `center` by default.
   * A slide as wide as the view rests the same whichever it is.
   */
  align?: "start" | "center" | "end" | undefined
  loop?: boolean | undefined
  /** The page's direction for the carousel, written as its root's `dir`. */
  direction?: "ltr" | "rtl" | undefined
}

type CarouselEvent = "select" | "reInit"
type CarouselListener = (api: CarouselApi) => void

export type CarouselApi = {
  /** The slide at the start of the view, from 0. */
  selectedScrollSnap: () => number
  /** One entry per slide, its index. */
  scrollSnapList: () => number[]
  canScrollPrev: () => boolean
  canScrollNext: () => boolean
  scrollPrev: () => void
  scrollNext: () => void
  scrollTo: (index: number) => void
  /** `select` when another slide is reached, `reInit` when the slides are counted again. */
  on: (event: CarouselEvent, listener: CarouselListener) => CarouselApi
  off: (event: CarouselEvent, listener: CarouselListener) => CarouselApi
}

/** What a Carousel hands its parts, as React's context does: getters, so they follow it. */
type CarouselContext = {
  readonly api: CarouselApi
  readonly orientation: "horizontal" | "vertical"
  readonly align: "start" | "center" | "end"
  readonly canScrollPrev: boolean
  readonly canScrollNext: boolean
  scrollPrev: () => void
  scrollNext: () => void
}

const CarouselContext = createContext<CarouselContext | null>(null)

function useCarousel() {
  const context = useContext(CarouselContext)
  if (!context)
    throw new Error("useCarousel must be used within a <Carousel />")
  return context
}

type CarouselSnapshot = Pick<
  CarouselState,
  "index" | "count" | "atStart" | "atEnd"
>

function Carousel(props: {
  opts?: CarouselOptions | undefined
  /** Goes on by itself: `true` (every 4 seconds), a delay in milliseconds, or `{ delay, stopOnInteraction }`. */
  autoplay?: boolean | number | CarouselAutoplay | undefined
  orientation?: "horizontal" | "vertical" | undefined
  setApi?: ((api: CarouselApi) => void) | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults({ orientation: "horizontal" } as const, props)
  const rest = omit(
    local,
    "opts",
    "autoplay",
    "orientation",
    "setApi",
    "class",
    "sx",
    "children"
  )
  const actions: { current: CarouselActions | null } = { current: null }
  const loop = () => local.opts?.loop ?? false
  // The root's state as last drawn, read by the api's methods when they are called.
  let snapshot: CarouselSnapshot = {
    index: 0,
    count: 0,
    atStart: true,
    atEnd: true,
  }
  const listeners = new Map<CarouselEvent, Set<CarouselListener>>()
  const api: CarouselApi = {
    selectedScrollSnap: () => snapshot.index,
    scrollSnapList: () =>
      Array.from({ length: snapshot.count }, (_, index) => index),
    canScrollPrev: () => (loop() ? snapshot.count > 1 : !snapshot.atStart),
    canScrollNext: () => (loop() ? snapshot.count > 1 : !snapshot.atEnd),
    scrollPrev: () => actions.current?.goToPrevious(),
    scrollNext: () => actions.current?.goToNext(),
    scrollTo: (index) => actions.current?.goTo(index),
    on: (event, listener) => {
      const set = listeners.get(event) ?? new Set()
      set.add(listener)
      listeners.set(event, set)
      return api
    },
    off: (event, listener) => {
      listeners.get(event)?.delete(listener)
      return api
    },
  }
  const emit = (event: CarouselEvent) => {
    for (const listener of listeners.get(event) ?? []) listener(api)
  }
  // The api's snapshot, and its listeners told of a new slide or a new count.
  const onState = (state: CarouselSnapshot) => {
    const previous = snapshot
    snapshot = state
    if (previous.count !== state.count) emit("reInit")
    if (previous.index !== state.index) emit("select")
  }
  createEffect(
    () => local.setApi,
    (setApi) => {
      setApi?.(api)
    }
  )
  const scrollPrev = () => actions.current?.goToPrevious()
  const scrollNext = () => actions.current?.goToNext()
  const onKeyDown = (event: KeyboardEvent) => {
    // The viewport takes its own arrows when it is focused, and marks them.
    if (event.defaultPrevented) return
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      scrollPrev()
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      scrollNext()
    }
  }

  const labels = useLabels("carousel")
  return (
    <CarouselPrimitive.Root
      orientation={local.orientation}
      loop={loop()}
      autoplay={local.autoplay}
      actionsRef={actions}
      onKeyDown={onKeyDown}
      role="region"
      aria-roledescription={labels().carousel}
      data-slot="carousel"
      dir={local.opts?.direction}
      {...rest}
      {...styleProps(local.class, carousel.root, local.sx)}
      render={(rootProps, state: Accessor<CarouselState>) => {
        createEffect(
          () => {
            const { index, count, atStart, atEnd } = state()
            return { index, count, atStart, atEnd }
          },
          (next) => {
            onState(next)
          }
        )
        const canScroll = () => loop() && state().count > 1
        return (
          <CarouselContext
            value={{
              api,
              get orientation() {
                return local.orientation
              },
              get align() {
                return local.opts?.align ?? "center"
              },
              get canScrollPrev() {
                return canScroll() || !state().atStart
              },
              get canScrollNext() {
                return canScroll() || !state().atEnd
              },
              scrollPrev,
              scrollNext,
            }}
          >
            <div {...rootProps()}>{local.children}</div>
          </CarouselContext>
        )
      }}
    />
  )
}

function CarouselContent(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  const context = useCarousel()
  return (
    <div sx={carousel.viewport} data-slot="carousel-content">
      <CarouselPrimitive.Viewport
        {...rest}
        {...styleProps(
          props.class,
          context.orientation === "horizontal"
            ? [carousel.content, carousel.scrollerKirana]
            : [carousel.contentVertical, carousel.scrollerVerticalKirana],
          props.sx
        )}
      >
        {props.children}
      </CarouselPrimitive.Viewport>
    </div>
  )
}

function CarouselItem(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  const context = useCarousel()
  const labels = useLabels("carousel")
  return (
    <CarouselPrimitive.Item
      role="group"
      aria-roledescription={labels().slide}
      data-slot="carousel-item"
      {...rest}
      {...styleProps(
        props.class,
        context.orientation === "horizontal"
          ? carousel.item
          : carousel.itemVertical,
        context.align === "start"
          ? carousel.itemKirana
          : context.align === "end"
            ? carousel.itemKiranaEnd
            : carousel.itemKiranaCenter,
        props.sx
      )}
    >
      {props.children}
    </CarouselPrimitive.Item>
  )
}

function CarouselNext(props: {
  /** The button's name, which a screen reader announces: "Next slide". */
  label?: string | undefined
  variant?: ButtonVariants["variant"] | undefined
  size?: ButtonVariants["size"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults(
    { variant: "outline", size: "icon-sm" } as const,
    props
  )
  const rest = omit(
    local,
    "label",
    "variant",
    "size",
    "class",
    "sx",
    "children"
  )
  const context = useCarousel()
  const labels = useLabels("carousel")
  return (
    <CarouselPrimitive.Next
      {...rest}
      render={(nextProps) => (
        <Button
          {...nextProps()}
          data-slot="carousel-next"
          variant={local.variant}
          size={local.size}
          class={local.class}
          sx={[
            context.orientation === "horizontal"
              ? carousel.next
              : carousel.nextVertical,
            local.sx,
          ]}
        >
          <IconPlaceholder
            lucide="ChevronRightIcon"
            tabler="IconChevronRight"
            hugeicons="ArrowRight01Icon"
            phosphor="CaretRightIcon"
            remixicon="RiArrowRightSLine"
            {...styleProps(carousel.flip)}
          />
          <span sx={visuallyHidden}>{local.label ?? labels().next}</span>
        </Button>
      )}
    />
  )
}

function CarouselPrevious(props: {
  /** The button's name, which a screen reader announces: "Previous slide". */
  label?: string | undefined
  variant?: ButtonVariants["variant"] | undefined
  size?: ButtonVariants["size"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults(
    { variant: "outline", size: "icon-sm" } as const,
    props
  )
  const rest = omit(
    local,
    "label",
    "variant",
    "size",
    "class",
    "sx",
    "children"
  )
  const context = useCarousel()
  const labels = useLabels("carousel")
  return (
    <CarouselPrimitive.Previous
      {...rest}
      render={(previousProps) => (
        <Button
          {...previousProps()}
          data-slot="carousel-previous"
          variant={local.variant}
          size={local.size}
          class={local.class}
          sx={[
            context.orientation === "horizontal"
              ? carousel.previous
              : carousel.previousVertical,
            local.sx,
          ]}
        >
          <IconPlaceholder
            lucide="ChevronLeftIcon"
            tabler="IconChevronLeft"
            hugeicons="ArrowLeft01Icon"
            phosphor="CaretLeftIcon"
            remixicon="RiArrowLeftSLine"
            {...styleProps(carousel.flip)}
          />
          <span sx={visuallyHidden}>{local.label ?? labels().previous}</span>
        </Button>
      )}
    />
  )
}

export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  useCarousel,
}
