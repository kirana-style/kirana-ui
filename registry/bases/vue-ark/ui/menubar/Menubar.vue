<script setup lang="ts">
// The registry's own bar around Ark UI's menus (`bar.ts`), as Base UI's menubar is.
import { useSx } from "@kirana-style/core/vue"
import { onBeforeUnmount, onMounted, provide, ref, watchEffect } from "vue"

import { menubar } from "../../../../styles/menubar.styles"
import { MENUBAR, MenubarBar } from "./bar"

defineOptions({ inheritAttrs: false })

// Base UI's: the arrow keys go round from the last menu to the first.
const { loopFocus = true } = defineProps<{ loopFocus?: boolean | undefined }>()
const bar = new MenubarBar()
provide(MENUBAR, bar)
watchEffect(() => (bar.loopFocus = loopFocus))
const element = ref<HTMLElement>()
let release: (() => void) | undefined
onMounted(() => (release = element.value && bar.attach(element.value)))
onBeforeUnmount(() => release?.())
const { sx, attrs } = useSx()
</script>

<template>
  <div
    ref="element"
    data-slot="menubar"
    role="menubar"
    aria-orientation="horizontal"
    data-orientation="horizontal"
    v-bind="attrs"
    :sx="[menubar.root, sx]"
  >
    <slot />
  </div>
</template>
