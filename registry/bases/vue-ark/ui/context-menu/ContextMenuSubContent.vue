<script setup lang="ts">
import { MenuContent, MenuPositioner, useMenuContext } from "@ark-ui/vue"
import { useSx } from "@kirana-style/core/vue"
import { inject, shallowRef, watch, watchEffect } from "vue"

import { contextMenu } from "../../../../styles/context-menu.styles"
import { menuPositioner, menuSurface } from "../../../../styles/menu.styles"
import { popupMotion } from "../../../../styles/overlay.styles"
import { PLACEMENT } from "./placement"
import { closeSubmenuOnEscape, followSubmenuFocus } from "./submenu-focus"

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

// It takes the focus as it opens and gives it back as it closes, in that same task, and Escape
// closes it alone (`submenu-focus.ts`).
const menu = useMenuContext()
const content = shallowRef<HTMLElement | null>(null)
watch(content, (element, _previous, onCleanup) => {
  if (!element) return
  const open = () => menu.value.open
  const releases = [
    followSubmenuFocus(element, open),
    closeSubmenuOnEscape(element, open, () => menu.value.setOpen(false)),
  ]
  onCleanup(() => releases.forEach((release) => release()))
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
