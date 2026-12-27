<script setup lang="ts">
import { MenuContent, MenuPositioner, useMenuContext } from "@ark-ui/vue"
import { useSx } from "@kirana-style/core/vue"
import { inject, shallowRef, watch, watchEffect } from "vue"

import { contextMenu } from "../../../../styles/context-menu.styles"
import { menuPositioner, menuSurface } from "../../../../styles/menu.styles"
import { popupMotion } from "../../../../styles/overlay.styles"
import { PLACEMENT } from "./placement"
import {
  SUBMENU_CONTENT,
  closeSubmenuOffItsRow,
  closeSubmenuOnEscape,
  followSubmenuFocus,
} from "./submenu-focus"
import type { SubmenuContent } from "./submenu-focus"

defineOptions({ inheritAttrs: false })

// Base UI's placement, which the root places the popup with.
const {
  side = "inline-end",
  sideOffset = 0,
  align = "start",
  alignOffset = -3,
} = defineProps<{
  // Declared here, not imported: Vue resolves an imported props type through TypeScript's
  // JavaScript API, which TypeScript 7 does not have.
  side?:
    | "top"
    | "right"
    | "bottom"
    | "left"
    | "inline-start"
    | "inline-end"
    | undefined
  sideOffset?: number | undefined
  align?: "start" | "center" | "end" | undefined
  alignOffset?: number | undefined
}>()
const placement = inject(PLACEMENT, undefined)
watchEffect(() => {
  if (placement) placement.value = { side, sideOffset, align, alignOffset }
})
const { sx, attrs } = useSx()

// It takes the focus as a row of it is highlighted and gives it back as it closes, in that same
// task, closes as the menu around it moves off its row, and Escape closes it alone
// (`submenu-focus.ts`).
const menu = useMenuContext()
const submenu = inject<SubmenuContent | undefined>(SUBMENU_CONTENT, undefined)
const content = shallowRef<HTMLElement | null>(null)
watch(content, (element, _previous, onCleanup) => {
  if (!element) return
  if (submenu) submenu.element = element
  const open = () => menu.value.open
  const close = () => menu.value.setOpen(false)
  const releases = [
    followSubmenuFocus(element, open),
    closeSubmenuOffItsRow(element, open, close),
    closeSubmenuOnEscape(element, open, close),
  ]
  onCleanup(() => {
    for (const release of releases) release()
    if (submenu?.element === element) submenu.element = null
  })
})
const setContent = (value: unknown) => {
  const element =
    value && typeof value === "object" && "$el" in value
      ? (value as { $el: unknown }).$el
      : value
  content.value = element instanceof HTMLElement ? element : null
}
</script>

<template>
  <Teleport to="body">
    <MenuPositioner :sx="menuPositioner">
      <MenuContent
        :ref="setContent"
        data-slot="context-menu-sub-content"
        v-bind="attrs"
        :sx="[
          popupMotion,
          menuSurface,
          contextMenu.content,
          contextMenu.subContent,
          sx,
        ]"
      >
        <slot />
      </MenuContent>
    </MenuPositioner>
  </Teleport>
</template>
