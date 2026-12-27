<script setup lang="ts">
import { MenuRoot, useLocaleContext } from "@ark-ui/vue"
import type { MenuRootProps } from "@ark-ui/vue"
// A submenu is a menu inside the menu: its trigger is an item of the outer one.
import { computed, provide, ref } from "vue"

import { positioning as place } from "../../../../lib/placement"
import type { PlacementProps } from "../../../../lib/placement"
import { PLACEMENT } from "./placement"
import { SUBMENU_CONTENT, submenuInitialFocus } from "./submenu-focus"
import type { SubmenuContent } from "./submenu-focus"

// It renders no element: what a caller passes (`v-model:open` …) goes to Ark's root.
defineOptions({ inheritAttrs: false })

const { positioning } = defineProps<{
  /** Ark's own placement, over what the content asks for. */
  positioning?: MenuRootProps["positioning"] | undefined
}>()

// The content's `side`, `align` and offsets (Base UI's), placed from here as Ark places a popup.
const placement = ref<PlacementProps>({})
provide(PLACEMENT, placement)
const locale = useLocaleContext()
const resolved = computed(() => ({
  ...place(placement.value, { rtl: locale?.value?.dir === "rtl" }),
  ...positioning,
}))

// The focus stays in the menu around it while the pointer opens it (`submenu-focus.ts`).
const submenu: SubmenuContent = { element: null }
provide(SUBMENU_CONTENT, submenu)
const initialFocusEl = submenuInitialFocus(submenu)
</script>

<template>
  <!--
    A submenu's content is mounted with its menu's, not when it first opens, so it is there when
    the submenu opens from the keyboard: Ark UI's menu then highlights the first item at once,
    where for a content not yet mounted it waits for the next animation frame, which an engine can
    run late.
  -->
  <MenuRoot
    loop-focus
    :positioning="resolved"
    :initial-focus-el="initialFocusEl"
    v-bind="$attrs"
  >
    <slot />
  </MenuRoot>
</template>
