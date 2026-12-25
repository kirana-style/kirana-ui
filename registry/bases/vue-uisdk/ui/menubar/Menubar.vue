<script setup lang="ts">
// ui-sdk's menubar: a row of menus, each `MenubarMenu` inside joining it.
import { Menubar as MenubarPrimitive } from "@ui-sdk/vue/menubar"
import { useSx } from "@kirana-style/core/vue"

import { UisdkPart } from "../../../../lib/vue/uisdk-slot"
import { menubar } from "../../../../styles/menubar.styles"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
</script>

<template>
  <UisdkPart
    :part="MenubarPrimitive"
    slot-name="menubar"
    tag="div"
    v-bind="attrs"
    :sx="[menubar.root, sx]"
  >
    <slot />
  </UisdkPart>
</template>
