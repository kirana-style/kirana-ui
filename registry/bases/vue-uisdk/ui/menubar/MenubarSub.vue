<script setup lang="ts">
import { DropdownMenuSub } from "../dropdown-menu"

// It renders no element: what a caller passes (`v-model:open` …) goes to the submenu's root.
defineOptions({ inheritAttrs: false })
</script>

<template>
  <DropdownMenuSub v-bind="$attrs">
    <slot />
  </DropdownMenuSub>
</template>
