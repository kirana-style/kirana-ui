import {
  Component,
  Directive,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
} from "@angular/core"
import {
  KpCarousel,
  KpCarouselItem,
  KpCarouselNext,
  KpCarouselPrevious,
  KpCarouselViewport,
  hostInputs,
} from "@kirana-ui/angular"
import type {
  CarouselActions,
  CarouselAutoplay,
  CarouselState,
} from "@kirana-ui/angular"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { IconPlaceholder } from "../../../icons/angular"
import { injectLabels } from "../../../lib/angular/labels-provider"
import { button } from "../../../styles/button.styles"
import { carousel } from "../../../styles/carousel.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

/** The carousel's options: `align`, `loop` and `direction`. */
export type CarouselOptions = {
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

type CarouselSnapshot = Pick<
  CarouselState,
  "index" | "count" | "atStart" | "atEnd"
>

/**
 * A carousel: `<div kuiCarousel [opts]="{ loop: true }">` around its content and arrows, which
 * scrolls natively: the slides snap in the content's scroll box, and a mouse drags it. `autoplay`
 * makes it play by itself (present for every 4 seconds, a delay in milliseconds, or
 * `{ delay, stopOnInteraction }`); `(setApi)` gives a `CarouselApi`; the left and right arrow keys
 * move it.
 */
@Directive({
  selector: "[kuiCarousel]",
  hostDirectives: [KpCarousel],
  providers: [provideSxPart()],
  host: {
    "data-slot": "carousel",
    role: "region",
    "[attr.aria-roledescription]": "roleDescription() ?? labels().carousel",
    "[attr.dir]": "opts()?.direction",
    "[class]": "part().class",
    "[style]": "part().style",
    "(keydown)": "keydown($event)",
  },
})
class Carousel {
  readonly orientation = input<"horizontal" | "vertical">("horizontal")
  readonly opts = input<CarouselOptions>()
  readonly autoplay = input<
    boolean | number | CarouselAutoplay | undefined,
    boolean | number | CarouselAutoplay | "" | undefined
  >(undefined, { transform: (value) => (value === "" ? true : value) })
  readonly sx = input<SxInput>()
  /** What the region is called, which a screen reader announces: "carousel". */
  readonly roleDescription = input<string | undefined>(undefined, {
    alias: "aria-roledescription",
  })
  protected readonly labels = injectLabels("carousel")
  readonly setApi = output<CarouselApi>()
  protected readonly part = computed(() => partSx(carousel.root, this.sx()))
  private readonly root = inject(KpCarousel, { self: true })
  private readonly actions: { current: CarouselActions | null } = {
    current: null,
  }
  private readonly loop = computed(() => this.opts()?.loop ?? false)
  /** Where a slide rests in the view, for the slides. */
  readonly align = computed(() => this.opts()?.align ?? "center")
  /** Whether Previous and Next can move, for the parts and `useCarousel`'s callers. */
  readonly canScrollPrev = computed(
    () =>
      (this.loop() && this.root.state().count > 1) || !this.root.state().atStart
  )
  readonly canScrollNext = computed(
    () =>
      (this.loop() && this.root.state().count > 1) || !this.root.state().atEnd
  )
  // The root's state as last drawn, read by the api's methods when they are called.
  private snapshot: CarouselSnapshot = {
    index: 0,
    count: 0,
    atStart: true,
    atEnd: true,
  }
  private readonly listeners = new Map<CarouselEvent, Set<CarouselListener>>()
  readonly api: CarouselApi = {
    selectedScrollSnap: () => this.snapshot.index,
    scrollSnapList: () =>
      Array.from({ length: this.snapshot.count }, (_, index) => index),
    canScrollPrev: () =>
      this.loop() ? this.snapshot.count > 1 : !this.snapshot.atStart,
    canScrollNext: () =>
      this.loop() ? this.snapshot.count > 1 : !this.snapshot.atEnd,
    scrollPrev: () => this.scrollPrev(),
    scrollNext: () => this.scrollNext(),
    scrollTo: (index) => this.actions.current?.goTo(index),
    on: (event, listener) => {
      const set = this.listeners.get(event) ?? new Set()
      set.add(listener)
      this.listeners.set(event, set)
      return this.api
    },
    off: (event, listener) => {
      this.listeners.get(event)?.delete(listener)
      return this.api
    },
  }

  constructor() {
    hostInputs(KpCarousel, {
      orientation: this.orientation,
      loop: this.loop,
      autoplay: this.autoplay,
      actionsRef: () => this.actions,
    })
    // The api's snapshot, and its listeners told of a new slide or a new count.
    effect(() => {
      const { index, count, atStart, atEnd } = this.root.state()
      const previous = this.snapshot
      this.snapshot = { index, count, atStart, atEnd }
      if (previous.count !== count) this.emit("reInit")
      if (previous.index !== index) this.emit("select")
    })
    afterNextRender(() => this.setApi.emit(this.api))
  }

  scrollPrev() {
    this.actions.current?.goToPrevious()
  }

  scrollNext() {
    this.actions.current?.goToNext()
  }

  private emit(event: CarouselEvent) {
    for (const listener of this.listeners.get(event) ?? []) listener(this.api)
  }

  protected keydown(event: Event) {
    // The viewport takes its own arrows when it is focused, and marks them.
    if (!(event instanceof KeyboardEvent) || event.defaultPrevented) return
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      this.scrollPrev()
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      this.scrollNext()
    }
  }
}

/** Clips the slides; the element inside it, which holds them, is the one that scrolls. */
@Component({
  selector: "[kuiCarouselContent]",
  imports: [KpCarouselViewport],
  providers: [provideSxPart()],
  host: {
    "data-slot": "carousel-content",
    "[class]": "viewport",
  },
  template: `<div
    kpCarouselViewport
    [class]="part().class"
    [style]="part().style"
  >
    <ng-content />
  </div>`,
})
class CarouselContent {
  readonly sx = input<SxInput>()
  private readonly root = inject(Carousel)
  protected readonly viewport = partSx(carousel.viewport, undefined).class
  protected readonly part = computed(() =>
    partSx(
      this.root.orientation() === "horizontal"
        ? [carousel.content, carousel.scrollerKirana]
        : [carousel.contentVertical, carousel.scrollerVerticalKirana],
      this.sx()
    )
  )
}

/** One slide. */
@Directive({
  selector: "[kuiCarouselItem]",
  hostDirectives: [{ directive: KpCarouselItem, inputs: ["index"] }],
  providers: [provideSxPart()],
  host: {
    "data-slot": "carousel-item",
    role: "group",
    "[attr.aria-roledescription]": "roleDescription() ?? labels().slide",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class CarouselItem {
  readonly sx = input<SxInput>()
  /** What each item is called, which a screen reader announces: "slide". */
  readonly roleDescription = input<string | undefined>(undefined, {
    alias: "aria-roledescription",
  })
  protected readonly labels = injectLabels("carousel")
  private readonly root = inject(Carousel)
  protected readonly part = computed(() =>
    partSx(
      [
        this.root.orientation() === "horizontal"
          ? carousel.item
          : carousel.itemVertical,
        this.root.align() === "start"
          ? carousel.itemKirana
          : this.root.align() === "end"
            ? carousel.itemKiranaEnd
            : carousel.itemKiranaCenter,
      ],
      this.sx()
    )
  )
}

/** The arrow to the slide before, drawn as a Button (`outline`, `icon-sm`). */
@Component({
  selector: "button[kuiCarouselPrevious]",
  imports: [IconPlaceholder, SxDirective],
  hostDirectives: [KpCarouselPrevious],
  providers: [provideSxPart()],
  host: {
    "data-slot": "carousel-previous",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <svg
      iconPlaceholder
      lucide="ChevronLeftIcon"
      tabler="IconChevronLeft"
      hugeicons="ArrowLeft01Icon"
      phosphor="CaretLeftIcon"
      remixicon="RiArrowLeftSLine"
      [sx]="flip"
    ></svg>
    <span [sx]="hidden">{{ label() ?? labels().previous }}</span>
  `,
})
class CarouselPrevious {
  readonly variant = input<ButtonVariants["variant"]>("outline")
  readonly size = input<ButtonVariants["size"]>("icon-sm")
  readonly sx = input<SxInput>()
  /** The button's name, which a screen reader announces: "Previous slide". */
  readonly label = input<string | undefined>()
  protected readonly labels = injectLabels("carousel")
  private readonly root = inject(Carousel)
  protected readonly flip = carousel.flip
  protected readonly hidden = visuallyHidden
  protected readonly part = computed(() =>
    partSx(
      [
        button({ variant: this.variant(), size: this.size() }),
        this.root.orientation() === "horizontal"
          ? carousel.previous
          : carousel.previousVertical,
      ],
      this.sx()
    )
  )
}

/** The arrow to the slide after. */
@Component({
  selector: "button[kuiCarouselNext]",
  imports: [IconPlaceholder, SxDirective],
  hostDirectives: [KpCarouselNext],
  providers: [provideSxPart()],
  host: {
    "data-slot": "carousel-next",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <svg
      iconPlaceholder
      lucide="ChevronRightIcon"
      tabler="IconChevronRight"
      hugeicons="ArrowRight01Icon"
      phosphor="CaretRightIcon"
      remixicon="RiArrowRightSLine"
      [sx]="flip"
    ></svg>
    <span [sx]="hidden">{{ label() ?? labels().next }}</span>
  `,
})
class CarouselNext {
  readonly variant = input<ButtonVariants["variant"]>("outline")
  readonly size = input<ButtonVariants["size"]>("icon-sm")
  readonly sx = input<SxInput>()
  /** The button's name, which a screen reader announces: "Next slide". */
  readonly label = input<string | undefined>()
  protected readonly labels = injectLabels("carousel")
  private readonly root = inject(Carousel)
  protected readonly flip = carousel.flip
  protected readonly hidden = visuallyHidden
  protected readonly part = computed(() =>
    partSx(
      [
        button({ variant: this.variant(), size: this.size() }),
        this.root.orientation() === "horizontal"
          ? carousel.next
          : carousel.nextVertical,
      ],
      this.sx()
    )
  )
}

export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
}
