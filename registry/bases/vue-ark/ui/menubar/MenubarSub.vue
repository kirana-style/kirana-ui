<script setup lang="ts">
import { DropdownMenuSub } from "../dropdown-menu"

// It renders no element: what a caller passes (`v-model:open` …) goes to the submenu's root.
defineOptions({ inheritAttrs: false })
</script>

<template>
  <!-- Its rows go round from the last to the first, as Base UI's do; Ark's stop there unless told. -->
  <DropdownMenuSub loop-focus v-bind="$attrs">
    <slot />
  </DropdownMenuSub>
</template>
