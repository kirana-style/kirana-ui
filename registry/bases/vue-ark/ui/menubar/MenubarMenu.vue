<script setup lang="ts">
// One of the bar's menus, DropdownMenu's: Ark UI's menu, open as the bar asks, its trigger named so
// the bar finds it.
import { inject, onBeforeUnmount, useId } from "vue"

import { DropdownMenu } from "../dropdown-menu"
import { MENUBAR } from "./bar"
import type { MenubarBar } from "./bar"

// It renders no element: what a caller passes goes to the menu's root.
defineOptions({ inheritAttrs: false })

const { defaultOpen = false } = defineProps<{
  defaultOpen?: boolean | undefined
}>()
// `v-model:open`, as DropdownMenu's; kept here when the caller keeps none, so the bar can switch it.
const open = defineModel<boolean>("open", { default: false })
if (defaultOpen) open.value = true
const trigger = `menubar-trigger-${useId()}`
const ids = { trigger }
const remove = inject<MenubarBar | undefined>(MENUBAR, undefined)?.add({
  trigger,
  open: () => open.value,
  setOpen: (next) => (open.value = next),
})
onBeforeUnmount(() => remove?.())
</script>

<template>
  <!-- Its rows go round from the last to the first, as Base UI's do; Ark's stop there unless told. -->
  <DropdownMenu v-model:open="open" :ids="ids" loop-focus v-bind="$attrs">
    <slot />
  </DropdownMenu>
</template>
