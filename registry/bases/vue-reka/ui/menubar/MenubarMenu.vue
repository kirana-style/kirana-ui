<script setup lang="ts">
// One of the bar's menus: Reka's, whose open state the bar keeps (its `value` names it there).
import { MenubarMenu } from "reka-ui"

// It renders no element: what a caller passes (`value` …) goes to Reka's menu.
defineOptions({ inheritAttrs: false })
</script>

<template>
  <!-- Closed, the popup leaves the page, as Base UI's does; Reka keeps it while its exit runs. -->
  <MenubarMenu v-bind="$attrs">
    <slot />
  </MenubarMenu>
</template>
