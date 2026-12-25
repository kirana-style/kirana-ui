<script setup lang="ts">
// Reka UI's menubar: a row of menus, each `MenubarMenu` inside one of its items. `v-model` is the
// open menu's `value`, as Reka's root takes it.
import { MenubarRoot } from "reka-ui"
import { useSx } from "@kirana-style/core/vue"

import { menubar } from "../../../../styles/menubar.styles"

defineOptions({ inheritAttrs: false })

// The arrow keys go round from the last menu to the first, as Base UI's do; Reka's stop there
// unless told.
const { loop = true } = defineProps<{ loop?: boolean | undefined }>()
const { sx, attrs } = useSx()
</script>

<template>
  <MenubarRoot
    data-slot="menubar"
    :loop="loop"
    v-bind="attrs"
    :sx="[menubar.root, sx]"
  >
    <slot />
  </MenubarRoot>
</template>
