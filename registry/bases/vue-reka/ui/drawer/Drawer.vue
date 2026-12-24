<script setup lang="ts">
import { DrawerRoot } from "reka-ui"
import { computed, provide, reactive } from "vue"

import { DRAWER } from "./context"
import type { SwipeDirection } from "./context"

const props = withDefaults(
  defineProps<{
    /** Base UI's: `true`, `"trap-focus"` (focus kept inside, the page still usable) or `false`. */
    modal?: boolean | "trap-focus" | undefined
    showSwipeHandle?: boolean | undefined
    snapPoints?: (number | string)[] | undefined
    swipeDirection?: SwipeDirection | undefined
    /** Base UI's name for staying open on a click outside. */
    disablePointerDismissal?: boolean | undefined
  }>(),
  { modal: true, showSwipeHandle: false, swipeDirection: "down" }
)

// Reka's Drawer is Base UI's, its sides physical as Base UI's are.
provide(
  DRAWER,
  reactive({
    hasSnapPoints: computed(() => (props.snapPoints?.length ?? 0) > 0),
    modal: computed(() => props.modal),
    showSwipeHandle: computed(() => props.showSwipeHandle),
    swipeDirection: computed(() => props.swipeDirection),
    disablePointerDismissal: computed(() => props.disablePointerDismissal),
  })
)
</script>

<template>
  <DrawerRoot
    data-slot="drawer"
    :modal="modal"
    v-bind="snapPoints === undefined ? {} : { snapPoints }"
    :swipe-direction="swipeDirection"
  >
    <slot />
  </DrawerRoot>
</template>
