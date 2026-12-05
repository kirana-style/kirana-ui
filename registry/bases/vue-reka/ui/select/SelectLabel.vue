<script setup lang="ts">
import { SelectLabel } from "reka-ui"
import { useSx } from "@kirana-style/core/vue"

import { menuLabel } from "../../../../styles/menu.styles"
import { select } from "../../../../styles/select.styles"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
</script>

<template>
  <SelectLabel
    data-slot="select-label"
    v-bind="attrs"
    :sx="[menuLabel, select.label, sx]"
  >
    <slot />
  </SelectLabel>
</template>
