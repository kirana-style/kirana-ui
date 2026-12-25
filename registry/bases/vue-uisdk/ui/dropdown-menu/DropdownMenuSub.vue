<script setup lang="ts">
import { MenuSub } from "@ui-sdk/vue/menu"
</script>

<template>
  <MenuSub v-bind="$attrs">
    <slot />
  </MenuSub>
</template>
