<script setup lang="ts">
import { NavigationMenu } from "@kirana-ui/vue/navigation-menu"
import { useSx } from "@kirana-style/core/vue"

import { navigationMenu } from "../../../../styles/navigation-menu.styles"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
</script>

<template>
  <!-- Shown in the menu's viewport, as Base UI's content is. PF-124: sized by what it holds
       (`contentBits`), until the primitives' release that measures the content's own size. -->
  <NavigationMenu.Content
    data-slot="navigation-menu-content"
    v-bind="attrs"
    :sx="[navigationMenu.content, navigationMenu.contentBits, sx]"
  >
    <slot />
  </NavigationMenu.Content>
</template>
