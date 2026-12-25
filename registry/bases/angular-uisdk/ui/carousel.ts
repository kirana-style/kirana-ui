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
import type { OnInit } from "@angular/core"
import {
  Carousel as UiCarousel,
  CarouselContent as UiCarouselContent,
  CarouselItem as UiCarouselItem,
  CarouselNext as UiCarouselNext,
  CarouselPrevious as UiCarouselPrevious,
  CarouselViewport as UiCarouselViewport,
  createCarouselController,
} from "@ui-sdk/angular/carousel"
import type { CarouselPlayingChange } from "@ui-sdk/angular/carousel"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { IconPlaceholder } from "../../../icons/angular"
import { feedHostInput } from "../../../lib/angular/host-input"
import { injectLabels } from "../../../lib/angular/labels-provider"
import {
  holdAttributes,
  keepSlot,
  Unslotted,
} from "../../../lib/angular/uisdk-slot"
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

/** How it plays by itself: each slide's time, and whether a move of the person's own stops it. */
type CarouselAutoplay = {
  /** Milliseconds each slide stays before the next. Default `4000`. */
  delay?: number | undefined
  /** Whether a drag, a scroll, a key, Previous or Next stops it. Default `false`. */
  stopOnInteraction?: boolean | undefined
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

/** The moves of the person's own that stop ui-sdk's rotation, which `stopOnInteraction` keeps. */
const INTERACTIONS = new Set([
  "previous-press",
  "next-press",
  "item-press",
  "list-navigation",
  "swipe",
  "scroll",
])

/**
 * A carousel: `<div kuiCarousel [opts]="{ loop: true }">` around its content and arrows, on
 * ui-sdk's carousel, which scrolls natively: the slides snap in the content's scroll box, and a
 * mouse drags it. `autoplay` makes it play by itself (present for every 4 seconds, a delay in
 * milliseconds, or `{ delay, stopOnInteraction }`), as ui-sdk's rotation, which goes round past the
 * last slide and stops for good once keyboard focus moves in; `(setApi)` gives a `CarouselApi`;
 * the left and right arrow keys move it.
 */
@Directive({
  selector: "[kuiCarousel]",
  hostDirectives: [UiCarousel],
  providers: [provideSxPart()],
  host: {
    role: "region",
    "[attr.aria-roledescription]": "roleDescription() ?? labels().carousel",
    "[attr.dir]": "opts()?.direction",
    "[class]": "part().class",
    "[style]": "part().style",
    "(keydown)": "keydown($event)",
  },
})
class Carousel implements OnInit {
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
  private readonly root = inject(UiCarousel, { self: true })
  private readonly controller = createCarouselController()
  private readonly loop = computed(() => this.opts()?.loop ?? false)
  /** Where a slide rests in the view, for the slides. */
  readonly align = computed(() => this.opts()?.align ?? "center")
  /** `autoplay` as ui-sdk's rotation, or none. */
  private readonly rotation = computed(() => {
    const autoplay = this.autoplay()
    if (autoplay === undefined || autoplay === false) return undefined
    if (autoplay === true) return { delay: 4000, stopOnInteraction: false }
    if (typeof autoplay === "number")
      return { delay: autoplay, stopOnInteraction: false }
    return {
      delay: autoplay.delay ?? 4000,
      stopOnInteraction: autoplay.stopOnInteraction ?? false,
    }
  })
  /** Whether Previous and Next can move, for the arrows. */
  readonly canScrollPrev = computed(
    () => this.root.state()?.canPrevious ?? false
  )
  readonly canScrollNext = computed(() => this.root.state()?.canNext ?? false)
  private readonly feeds = [
    feedHostInput(this.root.controller, () => this.controller),
    feedHostInput(this.root.orientation, () => this.orientation()),
    feedHostInput(this.root.loop, () => this.loop()),
    feedHostInput(this.root.align, () => this.align()),
    feedHostInput(this.root.defaultPlaying, () => !!this.rotation()),
    feedHostInput(this.root.interval, () => this.rotation()?.delay),
  ]
  // The root's page and count as last drawn, which tell the api's listeners of a change.
  private snapshot = { page: 1, count: 0 }
  private readonly listeners = new Map<CarouselEvent, Set<CarouselListener>>()
  readonly api: CarouselApi = {
    selectedScrollSnap: () => this.controller.getPage() - 1,
    scrollSnapList: () =>
      Array.from(
        { length: this.controller.getPageCount() ?? 0 },
        (_, index) => index
      ),
    canScrollPrev: () => this.controller.canPrevious(),
    canScrollNext: () => this.controller.canNext(),
    scrollPrev: () => this.scrollPrev(),
    scrollNext: () => this.scrollNext(),
    scrollTo: (index) => void this.controller.setPage(index + 1),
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
    keepSlot("carousel")
    // Without `stopOnInteraction`, a move of the person's own leaves it playing from the slide
    // moved to, as Embla's Autoplay; ui-sdk's rotation would stop.
    this.root.beforePlayingChange.subscribe((change: CarouselPlayingChange) => {
      const rotation = this.rotation()
      if (
        rotation &&
        !rotation.stopOnInteraction &&
        !change.value &&
        INTERACTIONS.has(change.reason)
      )
        change.cancel()
    })
    // The api's listeners told of a new slide, or of the slides counted again.
    effect(() => {
      const state = this.root.state()
      if (!state) return
      const previous = this.snapshot
      this.snapshot = { page: state.page, count: state.pageCount ?? 0 }
      if (previous.count !== this.snapshot.count) this.emit("reInit")
      if (previous.page !== this.snapshot.page) this.emit("select")
    })
    afterNextRender(() => this.setApi.emit(this.api))
  }

  ngOnInit() {
    for (const write of this.feeds) write()
  }

  scrollPrev() {
    this.controller.previous()
  }

  scrollNext() {
    this.controller.next()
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

/**
 * Clips the slides; the element inside it, which holds them, is the one that scrolls: ui-sdk's
 * viewport, which scrolls, and its content, the row of slides, on one element, as the shadcn/ui
 * markup's single row with its negative margin, which the clip hides with the first slide's gutter.
 * ui-sdk writes the overflow and the snapping on it and scrolls it a frame at a time, so it takes
 * no smooth `scroll-behavior` (each frame would glide, and lag behind), only no scrollbar
 * (`carousel.scrollerUisdk`).
 */
@Component({
  selector: "[kuiCarouselContent]",
  imports: [Unslotted, UiCarouselContent, UiCarouselViewport],
  providers: [provideSxPart()],
  host: {
    "data-slot": "carousel-content",
    "[class]": "viewport",
  },
  template: `<div
    uiCarouselViewport
    uiCarouselContent
    kuiUnslotted
    tabindex="0"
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
      [
        this.root.orientation() === "horizontal"
          ? carousel.content
          : carousel.contentVertical,
        carousel.scrollerUisdk,
      ],
      this.sx()
    )
  )
}

/**
 * One slide, ui-sdk's, which counts the slides by their place in the page and labels each by it
 * ("1 of 5").
 */
@Directive({
  selector: "[kuiCarouselItem]",
  hostDirectives: [UiCarouselItem],
  providers: [provideSxPart()],
  host: {
    role: "group",
    "[attr.aria-roledescription]": "roleDescription() ?? labels().slide",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class CarouselItem {
  /** The slide's place, from 0, which ui-sdk reads from the page. */
  readonly index = input<number>()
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

  constructor() {
    keepSlot("carousel-item")
  }
}

/**
 * An arrow's `disabled` at its end, as shadcn/ui's: ui-sdk's step stays focusable there with
 * `aria-disabled`, and takes away a `disabled` it finds.
 */
function holdDisabled() {
  holdAttributes((name) => name === "disabled")
}

/** The arrow to the slide before, drawn as a Button (`outline`, `icon-sm`). */
@Component({
  selector: "button[kuiCarouselPrevious]",
  imports: [IconPlaceholder, SxDirective],
  hostDirectives: [UiCarouselPrevious],
  providers: [provideSxPart()],
  host: {
    "[disabled]": "!root.canScrollPrev()",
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
  protected readonly root = inject(Carousel)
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

  constructor() {
    keepSlot("carousel-previous")
    holdDisabled()
  }
}

/** The arrow to the slide after. */
@Component({
  selector: "button[kuiCarouselNext]",
  imports: [IconPlaceholder, SxDirective],
  hostDirectives: [UiCarouselNext],
  providers: [provideSxPart()],
  host: {
    "[disabled]": "!root.canScrollNext()",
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
  protected readonly root = inject(Carousel)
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

  constructor() {
    keepSlot("carousel-next")
    holdDisabled()
  }
}

export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
}
