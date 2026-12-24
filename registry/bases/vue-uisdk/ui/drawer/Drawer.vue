<script setup lang="ts">
import { Drawer } from "@ui-sdk/vue/drawer"
import { computed, provide, reactive } from "vue"

import { popupContainer } from "../../../../lib/vue/uisdk-slot"
import type { SwipeDirection } from "./context"
import { DRAWER } from "./context"

/**
 * ui-sdk's drawer, with Vue's Ark UI part's props: `swipe-direction` (the edge it leaves through) is
 * ui-sdk's `side`, `disable-pointer-dismissal` its `closeOnOutsidePress` inverted, `snap-points` as
 * fractions or lengths, which ui-sdk reads the same. Its popup renders in the body.
 */
const props = withDefaults(
  defineProps<{
    modal?: boolean | undefined
    showSwipeHandle?: boolean | undefined
    snapPoints?: (number | string)[] | undefined
    swipeDirection?: SwipeDirection | undefined
    disablePointerDismissal?: boolean | undefined
  }>(),
  { modal: true, showSwipeHandle: false, swipeDirection: "down" }
)
const open = defineModel<boolean | undefined>("open", { default: undefined })

const SIDES = {
  up: "top",
  down: "bottom",
  left: "left",
  right: "right",
} as const
const state = reactive({
  hasSnapPoints: computed(() => (props.snapPoints?.length ?? 0) > 0),
  modal: computed(() => props.modal),
  showSwipeHandle: computed(() => props.showSwipeHandle),
  swipeDirection: computed(() => props.swipeDirection),
})
provide(DRAWER, state)
const change = (value: boolean) => {
  open.value = value
}
</script>

<template>
  <Drawer
    data-slot="drawer"
    :container="popupContainer()"
    :modal="modal"
    :snap-points="snapPoints as never"
    :side="SIDES[swipeDirection]"
    v-bind="{
      ...(disablePointerDismissal === undefined
        ? {}
        : { closeOnOutsidePress: !disablePointerDismissal }),
      ...(open === undefined ? {} : { open }),
      ...$attrs,
    }"
    @update:open="change"
  >
    <slot />
  </Drawer>
</template>
