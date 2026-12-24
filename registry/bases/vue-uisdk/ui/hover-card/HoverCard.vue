<script setup lang="ts">
import { HoverCard } from "@ui-sdk/vue/hover-card"

import { popupContainer } from "../../../../lib/vue/uisdk-slot"

/**
 * Ark UI's hover card root's props on ui-sdk's: `open-delay` and `close-delay` are its `delay` and
 * `closeDelay`. Its popup renders in the body, as Base UI's portal puts it.
 */
const { openDelay, closeDelay } = defineProps<{
  openDelay?: number | undefined
  closeDelay?: number | undefined
}>()
const open = defineModel<boolean | undefined>("open", { default: undefined })
</script>

<template>
  <HoverCard
    :container="popupContainer()"
    v-bind="{
      ...(openDelay === undefined ? {} : { delay: openDelay }),
      ...(closeDelay === undefined ? {} : { closeDelay }),
      ...(open === undefined ? {} : { open }),
      ...$attrs,
    }"
    @update:open="(value: boolean) => (open = value)"
  >
    <slot />
  </HoverCard>
</template>
