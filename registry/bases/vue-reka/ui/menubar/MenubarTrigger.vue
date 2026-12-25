<script setup lang="ts">
import { MenubarTrigger } from "reka-ui"
import { useSx } from "@kirana-style/core/vue"

import { menubar } from "../../../../styles/menubar.styles"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
</script>

<template>
  <MenubarTrigger
    data-slot="menubar-trigger"
    v-bind="attrs"
    :sx="[menubar.trigger, sx]"
  >
    <slot />
  </MenubarTrigger>
</template>
