<script setup lang="ts">
import { Dialog } from "@ui-sdk/vue/dialog"

import { popupContainer } from "../../../../lib/vue/uisdk-slot"

/**
 * ui-sdk's dialog, `v-model:open` passing through as Ark UI's part passes it. Its popup renders in
 * the body.
 */
</script>

<template>
  <Dialog data-slot="dialog" :container="popupContainer()" v-bind="$attrs">
    <slot />
  </Dialog>
</template>
