<script setup lang="ts">
import { Menu } from "@ui-sdk/vue/menu"

import { popupContainer } from "../../../../lib/vue/uisdk-slot"

/** ui-sdk's menu, `v-model:open` as Ark UI's part takes it; its popup renders in the body. */
const open = defineModel<boolean | undefined>("open", { default: undefined })
</script>

<template>
  <Menu
    data-slot="dropdown-menu"
    :container="popupContainer()"
    v-bind="{ ...(open === undefined ? {} : { open }), ...$attrs }"
    @update:open="(value: boolean) => (open = value)"
  >
    <slot />
  </Menu>
</template>
