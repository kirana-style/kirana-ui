<script setup lang="ts">
import { Drawer } from "@kirana-ui/vue/drawer"
import { computed, provide, reactive } from "vue"

import { DRAWER } from "./context"
import type { SwipeDirection } from "./context"

const props = withDefaults(
  defineProps<{
    /** Whether it blocks the page behind it (Kirana Primitives' `modal` is a boolean, as React's). */
    modal?: boolean | undefined
    showSwipeHandle?: boolean | undefined
    snapPoints?: (number | string)[] | undefined
    swipeDirection?: SwipeDirection | undefined
    /** Base UI's name for staying open on a click outside. */
    disablePointerDismissal?: boolean | undefined
  }>(),
  { modal: true, showSwipeHandle: false, swipeDirection: "down" }
)

// Kirana Primitives' Drawer is Base UI's, its sides physical as Base UI's are.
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
  <Drawer.Root
    :modal="modal"
    :snap-points="snapPoints"
    :swipe-direction="swipeDirection"
    :disable-pointer-dismissal="disablePointerDismissal"
  >
    <slot />
  </Drawer.Root>
</template>
