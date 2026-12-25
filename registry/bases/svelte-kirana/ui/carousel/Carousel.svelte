<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type {
    CarouselActions,
    CarouselAutoplay,
    CarouselState,
  } from "@kirana-ui/svelte"
  import { Carousel as CarouselPrimitive } from "@kirana-ui/svelte/carousel"
  import { onMount, setContext } from "svelte"
  import type { Snippet } from "svelte"
  import type { ClassValue } from "svelte/elements"

  import { carousel } from "../../../../styles/carousel.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { CAROUSEL, createCarouselApi } from "./context"
  import type {
    CarouselApi,
    CarouselContext,
    CarouselSnapshot,
  } from "./context"

  /**
   * The carousel, which scrolls natively: the slides snap in the content's scroll box, and a mouse
   * drags it. `opts` takes `align`, `loop` and `direction`; `autoplay` plays it by itself; `setApi`
   * is given a `CarouselApi` built from the root's state and actions.
   */
  let {
    opts,
    autoplay,
    orientation = "horizontal",
    setApi,
    class: className,
    children,
    ...rest
  }: {
    opts?:
      | {
          /**
           * Where a slide rests in the view, as its `scroll-snap-align`: Embla's `center` by default.
           * A slide as wide as the view rests the same whichever it is.
           */
          align?: "start" | "center" | "end" | undefined
          loop?: boolean | undefined
          /** The page's direction for the carousel, written as its root's `dir`. */
          direction?: "ltr" | "rtl" | undefined
        }
      | undefined
    /** Goes on by itself: `true` (every 4 seconds), a delay in milliseconds, or `{ delay, stopOnInteraction }`. */
    autoplay?: boolean | number | CarouselAutoplay | undefined
    orientation?: "horizontal" | "vertical" | undefined
    setApi?: ((api: CarouselApi) => void) | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("carousel")

  const actions: { current: CarouselActions | null } = { current: null }
  const loop = $derived(opts?.loop ?? false)
  // The root's state as last drawn, read by the api's methods when they are called.
  let snapshot: CarouselSnapshot = {
    index: 0,
    count: 0,
    atStart: true,
    atEnd: true,
  }
  const { api, emit } = createCarouselApi(
    () => snapshot,
    () => loop,
    actions
  )

  let canScrollPrev = $state(false)
  let canScrollNext = $state(false)
  // The api's snapshot and the arrows' state, and its listeners told of a new slide or a new count.
  function onState(state: CarouselSnapshot) {
    const previous = snapshot
    snapshot = state
    canScrollPrev = api.canScrollPrev()
    canScrollNext = api.canScrollNext()
    if (previous.count !== state.count) emit("reInit")
    if (previous.index !== state.index) emit("select")
  }
  // The arrows again when `loop` changes.
  $effect(() => {
    canScrollPrev = api.canScrollPrev()
    canScrollNext = api.canScrollNext()
  })

  /** Hands the root's state, as drawn, to the carousel, again whenever it changes. */
  const sync = (state: CarouselState) => () => {
    onState({
      index: state.index,
      count: state.count,
      atStart: state.atStart,
      atEnd: state.atEnd,
    })
  }

  onMount(() => setApi?.(api))

  const scrollPrev = () => actions.current?.goToPrevious()
  const scrollNext = () => actions.current?.goToNext()

  setContext<CarouselContext>(CAROUSEL, {
    api,
    get orientation() {
      return orientation
    },
    get align() {
      return opts?.align ?? "center"
    },
    get canScrollPrev() {
      return canScrollPrev
    },
    get canScrollNext() {
      return canScrollNext
    },
    scrollPrev,
    scrollNext,
  })

  function onkeydown(event: KeyboardEvent) {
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
</script>

<CarouselPrimitive.Root
  {orientation}
  {loop}
  {autoplay}
  actionsRef={actions}
  role="region"
  aria-roledescription={labels().carousel}
  data-slot="carousel"
  dir={opts?.direction}
  {...rest}
  sx={[carousel.root, className as Sx]}
  {onkeydown}
>
  {#snippet child({ props, state })}
    <div {...props} {@attach sync(state)}>
      {@render children?.()}
    </div>
  {/snippet}
</CarouselPrimitive.Root>
