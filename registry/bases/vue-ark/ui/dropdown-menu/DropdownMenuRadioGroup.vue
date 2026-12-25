<script setup lang="ts">
import { MenuRadioItemGroup } from "@ark-ui/vue"
import { provide } from "vue"

import { RADIO_GROUP } from "./radio-group"

const model = defineModel<string | undefined>()
provide(RADIO_GROUP, model)
</script>

<template>
  <MenuRadioItemGroup
    v-bind="model === undefined ? {} : { modelValue: model }"
    data-slot="dropdown-menu-radio-group"
    @update:model-value="model = $event"
  >
    <slot />
  </MenuRadioItemGroup>
</template>
