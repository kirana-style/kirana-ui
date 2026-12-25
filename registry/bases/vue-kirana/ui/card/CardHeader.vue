<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { card } from "../../../../styles/card.styles"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
</script>

<template>
  <div data-slot="card-header" v-bind="attrs" :sx="[card.header, sx]">
    <slot />
  </div>
</template>
