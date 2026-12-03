import { inject } from "vue"
import type { CarouselActions } from "@kirana-ui/vue"
import type { ComputedRef, InjectionKey, Ref } from "vue"

export type CarouselEvent = "select" | "reInit"
export type CarouselListener = (api: CarouselApi) => void

/** What `setApi` is given: the carousel's place, and ways to move it. */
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

/** The root's state as last drawn. */
export type CarouselSnapshot = {
  index: number
  count: number
  atStart: boolean
  atEnd: boolean
}

/**
 * One api for the carousel's life, reading its state when a method is called; `emit` tells its
 * listeners.
 */
export function createCarouselApi(
  snapshot: () => CarouselSnapshot,
  loop: () => boolean,
  actions: { current: CarouselActions | null }
) {
  const listeners = new Map<CarouselEvent, Set<CarouselListener>>()
  const api: CarouselApi = {
    selectedScrollSnap: () => snapshot().index,
    scrollSnapList: () =>
      Array.from({ length: snapshot().count }, (_, index) => index),
    canScrollPrev: () => (loop() ? snapshot().count > 1 : !snapshot().atStart),
    canScrollNext: () => (loop() ? snapshot().count > 1 : !snapshot().atEnd),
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
  return { api, emit }
}

/** What a Carousel hands its parts, as React's context does. */
export type CarouselContext = {
  api: CarouselApi
  orientation: ComputedRef<"horizontal" | "vertical">
  align: ComputedRef<"start" | "center" | "end">
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: Ref<boolean>
  canScrollNext: Ref<boolean>
}

export const CAROUSEL: InjectionKey<CarouselContext> = Symbol("carousel")

export function useCarousel() {
  const context = inject(CAROUSEL)
  if (!context)
    throw new Error("useCarousel must be used within a <Carousel />")
  return context
}
