<script setup lang="ts">
import { Carousel as CarouselPrimitive } from "@kirana-ui/vue/carousel"
import type { CarouselActions } from "@kirana-ui/vue"
import { useSx } from "@kirana-style/core/vue"
import { computed, defineComponent, onMounted, provide, ref, watch } from "vue"
import type { PropType } from "vue"

import { useLabels } from "../../../../lib/vue/labels-provider"
import { carousel } from "../../../../styles/carousel.styles"
import { CAROUSEL, createCarouselApi } from "./context"
import type { CarouselApi, CarouselSnapshot } from "./context"

defineOptions({ inheritAttrs: false })

/**
 * The carousel, which scrolls natively: the slides snap in the content's scroll box, and a mouse
 * drags it. `opts` takes `align`, `loop` and `direction`; `autoplay` plays it by itself; `setApi`
 * is given a `CarouselApi` built from the root's state and actions.
 */
const props = withDefaults(
  defineProps<{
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
    autoplay?:
      | boolean
      | number
      | { delay?: number | undefined; stopOnInteraction?: boolean | undefined }
      | undefined
    orientation?: "horizontal" | "vertical" | undefined
    setApi?: ((api: CarouselApi) => void) | undefined
  }>(),
  { orientation: "horizontal", autoplay: undefined }
)
const { sx, attrs } = useSx()
const labels = useLabels("carousel")

const actions: { current: CarouselActions | null } = { current: null }
const loop = computed(() => props.opts?.loop ?? false)
// The root's state as last drawn, read by the api's methods when they are called.
let snapshot: CarouselSnapshot = {
  index: 0,
  count: 0,
  atStart: true,
  atEnd: true,
}
const { api, emit } = createCarouselApi(
  () => snapshot,
  () => loop.value,
  actions
)

const canScrollPrev = ref(false)
const canScrollNext = ref(false)
// The api's snapshot and the arrows' state, and its listeners told of a new slide or a new count.
function onState(state: CarouselSnapshot) {
  const previous = snapshot
  snapshot = state
  canScrollPrev.value = api.canScrollPrev()
  canScrollNext.value = api.canScrollNext()
  if (previous.count !== state.count) emit("reInit")
  if (previous.index !== state.index) emit("select")
}
watch(loop, () => onState(snapshot))

/** Hands the root's state, as drawn, to the carousel. */
const CarouselSync = defineComponent({
  props: {
    state: { type: Object as PropType<CarouselSnapshot>, required: true },
  },
  setup(sync) {
    watch(
      () => ({
        index: sync.state.index,
        count: sync.state.count,
        atStart: sync.state.atStart,
        atEnd: sync.state.atEnd,
      }),
      (state) => onState(state),
      { immediate: true }
    )
    return () => null
  },
})

onMounted(() => props.setApi?.(api))

const scrollPrev = () => actions.current?.goToPrevious()
const scrollNext = () => actions.current?.goToNext()

function onKeydown(event: KeyboardEvent) {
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

provide(CAROUSEL, {
  api,
  orientation: computed(() => props.orientation),
  align: computed(() => props.opts?.align ?? "center"),
  scrollPrev,
  scrollNext,
  canScrollPrev,
  canScrollNext,
})
</script>

<template>
  <CarouselPrimitive.Root
    v-slot="{ state }"
    :orientation="orientation"
    :loop="loop"
    :autoplay="autoplay"
    :actions-ref="actions"
    role="region"
    :aria-roledescription="labels.carousel"
    data-slot="carousel"
    :dir="opts?.direction"
    v-bind="attrs"
    :sx="[carousel.root, sx]"
    @keydown="onKeydown"
  >
    <slot />
    <CarouselSync :state="state" />
  </CarouselPrimitive.Root>
</template>
