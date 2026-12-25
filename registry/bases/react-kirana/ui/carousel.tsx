"use client"

import * as React from "react"
import type { CarouselActions, CarouselAutoplay } from "@kirana-ui/react"
import { Carousel as CarouselPrimitive } from "@kirana-ui/react/carousel"
import { props as styleProps } from "@kirana-style/core"

import { Button } from "./button"
import { IconPlaceholder } from "../../../icons/icon-placeholder"
import { useLabels } from "../../../lib/labels-provider"
import type { Sx } from "../../../lib/sx"
import { carousel } from "../../../styles/carousel.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"

/**
 * The carousel on Kirana Primitives' (`@kirana-ui/react/carousel`), which scrolls natively: the slides snap in the content's scroll
 * box, and a mouse drags it. Its `opts` are Embla's that the primitive has: `align`, `loop` and
 * `direction`; `autoplay` takes the place of Embla's Autoplay plugin; `setApi` is given a
 * `CarouselApi` built from the root's state and actions, with the methods of Embla's that the
 * examples use.
 */
type CarouselOptions = {
  /**
   * Where a slide rests in the view, as its `scroll-snap-align`: Embla's `center` by default. A
   * slide as wide as the view rests the same whichever it is.
   */
  align?: "start" | "center" | "end" | undefined
  loop?: boolean | undefined
  /** The page's direction for the carousel, written as its root's `dir`. */
  direction?: "ltr" | "rtl" | undefined
}

type CarouselEvent = "select" | "reInit"
type CarouselListener = (api: CarouselApi) => void

type CarouselApi = {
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

type CarouselProps = {
  opts?: CarouselOptions | undefined
  /** Goes on by itself: `true` (every 4 seconds), a delay in milliseconds, or `{ delay, stopOnInteraction }`. */
  autoplay?: boolean | number | CarouselAutoplay | undefined
  orientation?: "horizontal" | "vertical" | undefined
  setApi?: ((api: CarouselApi) => void) | undefined
}

type CarouselContextProps = {
  api: CarouselApi
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: boolean
  canScrollNext: boolean
} & CarouselProps

const CarouselContext = React.createContext<CarouselContextProps | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)

  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />")
  }

  return context
}

type CarouselSnapshot = {
  index: number
  count: number
  atStart: boolean
  atEnd: boolean
}

/** Hands the root's state, as drawn, to the carousel once the page has it. */
function CarouselSync({
  state,
  onState,
}: {
  state: CarouselSnapshot
  onState: (state: CarouselSnapshot) => void
}) {
  React.useLayoutEffect(() => {
    onState(state)
  })
  return null
}

function Carousel({
  orientation = "horizontal",
  opts,
  autoplay,
  setApi,
  sx,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "className"> &
  CarouselProps & { sx?: Sx | undefined }) {
  const labels = useLabels("carousel")
  const actions = React.useRef<CarouselActions | null>(null)
  const loop = opts?.loop ?? false
  // The root's state as last drawn, read by the api's methods when they are called.
  const snapshot = React.useRef<CarouselSnapshot>({
    index: 0,
    count: 0,
    atStart: true,
    atEnd: true,
  })
  const listeners = React.useRef(
    new Map<CarouselEvent, Set<CarouselListener>>()
  )

  const api = React.useMemo<CarouselApi>(() => {
    const self: CarouselApi = {
      selectedScrollSnap: () => snapshot.current.index,
      scrollSnapList: () =>
        Array.from({ length: snapshot.current.count }, (_, index) => index),
      canScrollPrev: () =>
        loop ? snapshot.current.count > 1 : !snapshot.current.atStart,
      canScrollNext: () =>
        loop ? snapshot.current.count > 1 : !snapshot.current.atEnd,
      scrollPrev: () => actions.current?.goToPrevious(),
      scrollNext: () => actions.current?.goToNext(),
      scrollTo: (index) => actions.current?.goTo(index),
      on: (event, listener) => {
        const set = listeners.current.get(event) ?? new Set()
        set.add(listener)
        listeners.current.set(event, set)
        return self
      },
      off: (event, listener) => {
        listeners.current.get(event)?.delete(listener)
        return self
      },
    }
    return self
  }, [loop])

  const emit = React.useCallback(
    (event: CarouselEvent) => {
      for (const listener of listeners.current.get(event) ?? []) listener(api)
    },
    [api]
  )
  // The api's snapshot, and its listeners told of a new slide or a new count.
  const onState = React.useCallback(
    (state: CarouselSnapshot) => {
      const previous = snapshot.current
      snapshot.current = state
      if (previous.count !== state.count) emit("reInit")
      if (previous.index !== state.index) emit("select")
    },
    [emit]
  )

  const scrollPrev = React.useCallback(() => {
    actions.current?.goToPrevious()
  }, [])

  const scrollNext = React.useCallback(() => {
    actions.current?.goToNext()
  }, [])

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      // The viewport takes its own arrows when it is focused, and marks them.
      if (event.defaultPrevented) return
      if (event.key === "ArrowLeft") {
        event.preventDefault()
        scrollPrev()
      } else if (event.key === "ArrowRight") {
        event.preventDefault()
        scrollNext()
      }
    },
    [scrollPrev, scrollNext]
  )

  React.useEffect(() => {
    if (!setApi) return
    setApi(api)
  }, [api, setApi])

  return (
    <CarouselPrimitive.Root
      orientation={orientation}
      loop={loop}
      autoplay={autoplay}
      actionsRef={actions}
      onKeyDown={handleKeyDown}
      role="region"
      aria-roledescription={labels.carousel}
      data-slot="carousel"
      dir={opts?.direction}
      {...props}
      {...styleProps(carousel.root, sx)}
      render={(rootProps, state) => {
        const canScroll = loop && state.count > 1
        return (
          <CarouselContext.Provider
            value={{
              api,
              opts,
              autoplay,
              orientation,
              scrollPrev,
              scrollNext,
              canScrollPrev: canScroll || !state.atStart,
              canScrollNext: canScroll || !state.atEnd,
            }}
          >
            <div {...rootProps}>{children}</div>
            <CarouselSync
              state={{
                index: state.index,
                count: state.count,
                atStart: state.atStart,
                atEnd: state.atEnd,
              }}
              onState={onState}
            />
          </CarouselContext.Provider>
        )
      }}
    />
  )
}

function CarouselContent({
  sx,
  ...props
}: Omit<React.ComponentProps<"div">, "className"> & { sx?: Sx | undefined }) {
  const { orientation } = useCarousel()

  return (
    <div sx={carousel.viewport} data-slot="carousel-content">
      <CarouselPrimitive.Viewport
        {...props}
        {...styleProps(
          orientation === "horizontal"
            ? [carousel.content, carousel.scrollerKirana]
            : [carousel.contentVertical, carousel.scrollerVerticalKirana],
          sx
        )}
      />
    </div>
  )
}

function CarouselItem({
  sx,
  ...props
}: Omit<React.ComponentProps<"div">, "className"> & { sx?: Sx | undefined }) {
  const labels = useLabels("carousel")
  const { orientation, opts } = useCarousel()
  const align = opts?.align ?? "center"

  return (
    <CarouselPrimitive.Item
      role="group"
      aria-roledescription={labels.slide}
      data-slot="carousel-item"
      {...props}
      {...styleProps(
        orientation === "horizontal" ? carousel.item : carousel.itemVertical,
        align === "start"
          ? carousel.itemKirana
          : align === "end"
            ? carousel.itemKiranaEnd
            : carousel.itemKiranaCenter,
        sx
      )}
    />
  )
}

function CarouselPrevious({
  sx,
  variant = "outline",
  size = "icon-sm",
  label,
  ...props
}: React.ComponentProps<typeof Button> & {
  /** The button's name, which a screen reader announces: "Previous slide". */
  label?: string | undefined
}) {
  const labels = useLabels("carousel")
  const { orientation } = useCarousel()

  return (
    <CarouselPrimitive.Previous
      {...props}
      render={
        <Button
          data-slot="carousel-previous"
          variant={variant}
          size={size}
          sx={[
            orientation === "horizontal"
              ? carousel.previous
              : carousel.previousVertical,
            sx,
          ]}
        />
      }
    >
      <IconPlaceholder
        lucide="ChevronLeftIcon"
        tabler="IconChevronLeft"
        hugeicons="ArrowLeft01Icon"
        phosphor="CaretLeftIcon"
        remixicon="RiArrowLeftSLine"
        {...styleProps(carousel.flip)}
      />
      <span sx={visuallyHidden}>{label ?? labels.previous}</span>
    </CarouselPrimitive.Previous>
  )
}

function CarouselNext({
  sx,
  variant = "outline",
  size = "icon-sm",
  label,
  ...props
}: React.ComponentProps<typeof Button> & {
  /** The button's name, which a screen reader announces: "Next slide". */
  label?: string | undefined
}) {
  const labels = useLabels("carousel")
  const { orientation } = useCarousel()

  return (
    <CarouselPrimitive.Next
      {...props}
      render={
        <Button
          data-slot="carousel-next"
          variant={variant}
          size={size}
          sx={[
            orientation === "horizontal"
              ? carousel.next
              : carousel.nextVertical,
            sx,
          ]}
        />
      }
    >
      <IconPlaceholder
        lucide="ChevronRightIcon"
        tabler="IconChevronRight"
        hugeicons="ArrowRight01Icon"
        phosphor="CaretRightIcon"
        remixicon="RiArrowRightSLine"
        {...styleProps(carousel.flip)}
      />
      <span sx={visuallyHidden}>{label ?? labels.next}</span>
    </CarouselPrimitive.Next>
  )
}

export {
  type CarouselApi,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  useCarousel,
}
