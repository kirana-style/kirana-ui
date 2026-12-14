<script setup lang="ts">
// One of the bar's menus, DropdownMenu's: the primitives' menu finds the bar around it.
import { DropdownMenu } from "../dropdown-menu"

// It renders no element: what a caller passes (`v-model:open` …) goes to the menu's root.
defineOptions({ inheritAttrs: false })
</script>

<template>
  <DropdownMenu v-bind="$attrs">
    <slot />
  </DropdownMenu>
</template>
