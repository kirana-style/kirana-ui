<script setup lang="ts">
import { Menubar as MenubarPrimitive } from "@kirana-ui/vue/menubar"
import { useSx } from "@kirana-style/core/vue"

import { menubar } from "../../../../styles/menubar.styles"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
</script>

<template>
  <MenubarPrimitive data-slot="menubar" v-bind="attrs" :sx="[menubar.root, sx]">
    <slot />
  </MenubarPrimitive>
</template>
