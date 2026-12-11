<script setup lang="ts">
import { AlertDialog } from "@ui-sdk/vue/alert-dialog"

import { popupContainer } from "../../../../lib/vue/uisdk-slot"

/**
 * ui-sdk's alert dialog, `v-model:open` passing through as Ark UI's part passes it (ui-sdk's alert
 * dialog closes only by its buttons, as Base UI's). Its popup renders in the body.
 */
</script>

<template>
  <AlertDialog
    data-slot="alert-dialog"
    :container="popupContainer()"
    v-bind="$attrs"
  >
    <slot />
  </AlertDialog>
</template>
